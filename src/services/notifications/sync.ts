import type { Database } from '@/db/database';
import { createNotificationRepository } from '@/db/repositories/notification-repository';
import { createRoutineRepository } from '@/db/repositories/routine-repository';
import { createTaskRepository } from '@/db/repositories/task-repository';
import { strings } from '@/i18n/pt-BR';
import { isDueOn } from '@/utils/recurrence';
import { isRoutineDueOn } from '@/utils/routine';

import {
  applySchedule,
  cancelNotification,
  configureNotificationHandler,
  ensureReminderChannel,
  getReminderPermission,
  requestReminderPermission,
  type ScheduleCandidate,
} from './index';

type SourceType = 'routine' | 'task' | 'habit';

function parseSourceKey(sourceKey: string): { sourceType: SourceType; sourceId: string } {
  const separator = sourceKey.indexOf(':');
  const prefix = separator >= 0 ? sourceKey.slice(0, separator) : '';
  const sourceId = separator >= 0 ? sourceKey.slice(separator + 1) : sourceKey;
  const sourceType: SourceType =
    prefix === 'task' ? 'task' : prefix === 'habit' ? 'habit' : 'routine';
  return { sourceType, sourceId };
}

function weekdaysFor(probeAt: (date: Date) => boolean, from: Date): number[] {
  const weekdays: number[] = [];
  for (let day = 0; day < 7; day += 1) {
    const target = new Date(from);
    target.setDate(from.getDate() + ((day - from.getDay() + 7) % 7));
    if (probeAt(target)) weekdays.push(day);
  }
  return weekdays;
}

/** Monta os lembretes desejados a partir das rotinas/tarefas ativos. */
export async function collectCandidates(db: Database): Promise<ScheduleCandidate[]> {
  const routineRepo = createRoutineRepository(db);
  const taskRepo = createTaskRepository(db);

  const [routines, tasks] = await Promise.all([
    routineRepo.list({ active: true }),
    taskRepo.list({ active: true }),
  ]);

  const now = new Date();
  const candidates: ScheduleCandidate[] = [];

  for (const routine of routines) {
    if (!routine.reminderTime) continue;
    candidates.push({
      sourceKey: `routine:${routine.id}`,
      title: strings.produtos.remindersTitle,
      body: strings.produtos.remindersBody.replace('{name}', routine.name),
      time: routine.reminderTime,
      weekdays: weekdaysFor((date) => isRoutineDueOn(routine, date), now),
      active: routine.active,
    });
  }

  for (const task of tasks) {
    if (!task.reminderTime) continue;
    const sourceType: SourceType = task.category === 'habit' ? 'habit' : 'task';
    candidates.push({
      sourceKey: `${sourceType}:${task.id}`,
      title: strings.produtos.remindersTitle,
      body: strings.produtos.remindersBody.replace('{name}', task.title),
      time: task.reminderTime,
      weekdays: weekdaysFor((date) => isDueOn(date, task), now),
      active: task.active,
    });
  }

  return candidates;
}

/**
 * Sincroniza `notification_map` com o sistema. O mapa usa `id = sourceKey`;
 * o `expoNotificationId` é o identificador do agendamento. Sem permissão
 * concedida, nada fica agendado e o mapa é limpo.
 */
export async function syncReminders(db: Database): Promise<void> {
  configureNotificationHandler();
  await ensureReminderChannel();

  const repo = createNotificationRepository(db);
  const rows = await repo.list();

  const current = new Map<string, { identifier: string; fingerprint: string }>();
  for (const row of rows) {
    current.set(row.id, { identifier: row.expoNotificationId, fingerprint: '' });
  }

  const hasPermission = await getReminderPermission();
  const desired = hasPermission ? await collectCandidates(db) : [];

  await applySchedule(
    desired,
    current,
    async (candidate, identifier) => {
      const { sourceType, sourceId } = parseSourceKey(candidate.sourceKey);
      await repo.upsert({
        id: candidate.sourceKey,
        sourceType,
        sourceId,
        expoNotificationId: identifier,
      });
    },
    async (sourceKey) => {
      const { sourceType, sourceId } = parseSourceKey(sourceKey);
      await repo.deleteBySource(sourceType, sourceId);
    },
  );
}

/** Pede permissão e, se concedida, sincroniza automaticamente. */
export async function enableReminders(db: Database): Promise<boolean> {
  configureNotificationHandler();
  await ensureReminderChannel();
  const granted = await requestReminderPermission();
  if (granted) await syncReminders(db);
  return granted;
}

/** Cancela todos os lembretes e limpa o mapa. */
export async function disableReminders(db: Database): Promise<void> {
  const repo = createNotificationRepository(db);
  const rows = await repo.list();
  for (const row of rows) {
    await cancelNotification(row.expoNotificationId);
  }
  for (const row of rows) {
    const { sourceType, sourceId } = parseSourceKey(row.id);
    await repo.deleteBySource(sourceType, sourceId);
  }
}
