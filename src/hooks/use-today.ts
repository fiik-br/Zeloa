import { drizzle } from 'drizzle-orm/expo-sqlite';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useEffect, useMemo, useState } from 'react';

import type { Database } from '@/db/database';
import {
  createCompletionRepository,
  type Completion,
} from '@/db/repositories/completion-repository';
import { createRoutineRepository } from '@/db/repositories/routine-repository';
import { createTaskRepository } from '@/db/repositories/task-repository';
import * as schema from '@/db/schema';
import { strings } from '@/i18n/pt-BR';
import { todayLocalDateKey } from '@/utils/date';
import { isDueOn } from '@/utils/recurrence';
import {
  isRoutineDueOn,
  periodToTimeOfDay,
  sortToday,
  toTimeOfDay,
  type TodayItem,
} from '@/utils/routine';

export function useToday() {
  const sqlite = useSQLiteContext();
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const db = useMemo<Database>(() => drizzle(sqlite, { schema }), []);
  const routineRepo = useMemo(() => createRoutineRepository(db), [db]);
  const taskRepo = useMemo(() => createTaskRepository(db), [db]);
  const completionRepo = useMemo(() => createCompletionRepository(db), [db]);

  const [items, setItems] = useState<TodayItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    const date = todayLocalDateKey();
    setError(null);
    try {
      const day = new Date();
      const routines = await routineRepo.list({ active: true });
      const routineSteps = await Promise.all(
        routines
          .filter((r) => isRoutineDueOn(r, day))
          .map(async (r) => ({ routine: r, steps: await routineRepo.listSteps(r.id) })),
      );
      const routineItems: TodayItem[] = routineSteps.flatMap(({ routine, steps }) =>
        steps.map((s) => ({
          kind: 'routine_step',
          sourceType: 'routine_step',
          sourceId: s.id,
          title: s.title,
          instruction: s.instruction,
          timeOfDay: periodToTimeOfDay(routine.period),
          routineId: routine.id,
          productId: s.productId,
          waitSeconds: s.waitSeconds,
          done: false,
        })),
      );

      const taskList = await taskRepo.list({ active: true });
      const taskItems: TodayItem[] = taskList
        .filter((t) => isDueOn(day, t))
        .map((t) => ({
          kind: t.category === 'habit' ? 'habit' : 'task',
          sourceType: t.category === 'habit' ? 'habit' : 'task',
          sourceId: t.id,
          title: t.title,
          instruction: t.description,
          timeOfDay: toTimeOfDay(t.timeOfDay),
          done: false,
        }));

      const completions: Completion[] = await completionRepo.listByDate(date);
      const doneSet = new Set(completions.map((c) => `${c.sourceType}:${c.sourceId}`));
      const merged = [...routineItems, ...taskItems].map((item) => ({
        ...item,
        done: doneSet.has(`${item.sourceType}:${item.sourceId}`),
      }));
      merged.sort(sortToday);
      setItems(merged);
    } catch {
      setError(strings.hoje.error);
    } finally {
      setLoading(false);
    }
  }, [routineRepo, taskRepo, completionRepo]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void reload();
  }, [reload]);

  const toggle = useCallback(
    async (item: TodayItem): Promise<void> => {
      const date = todayLocalDateKey();
      const currently = item.done;
      if (currently) {
        await completionRepo.remove(date, item.sourceType, item.sourceId);
      } else {
        await completionRepo.add({
          date,
          sourceType: item.sourceType,
          sourceId: item.sourceId,
          productId: item.productId ?? null,
        });
      }
      await reload();
    },
    [completionRepo, reload],
  );

  return { date: todayLocalDateKey(), items, loading, error, reload, toggle };
}
