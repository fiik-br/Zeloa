import { drizzle } from 'drizzle-orm/expo-sqlite';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useEffect, useMemo, useState } from 'react';

import type { Database } from '@/db/database';
import * as schema from '@/db/schema';
import { createCompletionRepository } from '@/db/repositories/completion-repository';
import { createRoutineRepository } from '@/db/repositories/routine-repository';
import { createTaskRepository } from '@/db/repositories/task-repository';
import { strings } from '@/i18n/pt-BR';
import { addDaysTo, parseLocalDateKey, toLocalDateKey, todayLocalDateKey } from '@/utils/date';
import {
  buildDayStats,
  computeStreaks,
  summarize,
  summarizeEmpty,
  type DayInput,
  type ProgressDay,
  type ProgressSummary,
  type Streak,
} from '@/utils/progress';
import { isRoutineDueOn } from '@/utils/routine';
import { isDueOn } from '@/utils/recurrence';

export type ProgressPeriod = 7 | 30 | 90;

export interface ProgressByType {
  routine: number;
  habit: number;
  task: number;
}

export interface ProgressState {
  loading: boolean;
  error: string | null;
  period: ProgressPeriod;
  days: ProgressDay[];
  summary: ProgressSummary;
  byType: ProgressByType;
  streak: Streak;
  reload: () => Promise<void>;
}

export function useProgress(period: ProgressPeriod): ProgressState {
  const sqlite = useSQLiteContext();
  const db = useMemo<Database>(() => drizzle(sqlite, { schema }), [sqlite]);
  const routineRepo = useMemo(() => createRoutineRepository(db), [db]);
  const taskRepo = useMemo(() => createTaskRepository(db), [db]);
  const completionRepo = useMemo(() => createCompletionRepository(db), [db]);

  const [state, setState] = useState<Omit<ProgressState, 'period' | 'reload'>>({
    loading: true,
    error: null,
    days: [],
    summary: summarizeEmpty(),
    byType: { routine: 0, habit: 0, task: 0 },
    streak: { current: 0, best: 0 },
  });

  const reload = useCallback(async () => {
    setState((previous) => ({ ...previous, loading: true, error: null }));
    try {
      const todayKey = todayLocalDateKey();
      const start = addDaysTo(parseLocalDateKey(todayKey), -(period - 1));
      const [routines, stepOwners, tasks, allCompletions] = await Promise.all([
        routineRepo.list(),
        routineRepo.listStepOwners(),
        taskRepo.list(),
        completionRepo.listBetween('0000-01-01', todayKey),
      ]);

      const activeRoutines = routines.filter((routine) => routine.active);
      const stepsByRoutine = new Map<string, number>();
      for (const step of stepOwners) {
        stepsByRoutine.set(step.routineId, (stepsByRoutine.get(step.routineId) ?? 0) + 1);
      }

      const doneByDate = new Map<string, number>();
      const typeCounts: ProgressByType = { routine: 0, habit: 0, task: 0 };
      for (const completion of allCompletions) {
        doneByDate.set(completion.date, (doneByDate.get(completion.date) ?? 0) + 1);
        if (completion.date >= toLocalDateKey(start)) {
          if (completion.sourceType === 'routine_step') typeCounts.routine += 1;
          else if (completion.sourceType === 'habit') typeCounts.habit += 1;
          else typeCounts.task += 1;
        }
      }

      const dayInputs: DayInput[] = [];
      let cursor = start;
      while (true) {
        const dateKey = toLocalDateKey(cursor);
        let scheduled = 0;
        for (const routine of activeRoutines) {
          if (isRoutineDueOn(routine, cursor)) {
            scheduled += stepsByRoutine.get(routine.id) ?? 0;
          }
        }
        for (const task of tasks) {
          if (isDueOn(cursor, task)) scheduled += 1;
        }
        dayInputs.push({ dateKey, scheduled, done: doneByDate.get(dateKey) ?? 0 });
        if (dateKey === todayKey) break;
        cursor = addDaysTo(cursor, 1);
      }

      const days = buildDayStats(dayInputs);
      setState({
        loading: false,
        error: null,
        days,
        summary: summarize(days),
        byType: typeCounts,
        streak: computeStreaks(doneByDate.keys(), todayKey),
      });
    } catch {
      setState((previous) => ({ ...previous, loading: false, error: strings.progresso.loadError }));
    }
  }, [period, routineRepo, taskRepo, completionRepo]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void reload();
  }, [reload]);

  return { ...state, period, reload };
}
