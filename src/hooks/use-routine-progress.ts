import { drizzle } from 'drizzle-orm/expo-sqlite';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useEffect, useMemo, useState } from 'react';

import type { Database } from '@/db/database';
import * as schema from '@/db/schema';
import { createCompletionRepository } from '@/db/repositories/completion-repository';
import { createRoutineRepository } from '@/db/repositories/routine-repository';
import { strings } from '@/i18n/pt-BR';

export interface RoutineDayProgress {
  /** Etapas concluídas no dia. */
  done: number;
  /** Etapas cadastradas na rotina. */
  total: number;
}

/** Progresso de cada rotina em um dia local (`YYYY-MM-DD`). */
export function useRoutineProgress(dateKey: string) {
  const sqlite = useSQLiteContext();
  const db = useMemo<Database>(() => drizzle(sqlite, { schema }), [sqlite]);
  const routineRepo = useMemo(() => createRoutineRepository(db), [db]);
  const completionRepo = useMemo(() => createCompletionRepository(db), [db]);

  const [progress, setProgress] = useState<Record<string, RoutineDayProgress>>({});
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    setError(null);
    try {
      const [steps, completions] = await Promise.all([
        routineRepo.listStepOwners(),
        completionRepo.listByDate(dateKey),
      ]);

      const routineByStep: Record<string, string> = {};
      const totals: Record<string, number> = {};
      steps.forEach((step) => {
        routineByStep[step.id] = step.routineId;
        totals[step.routineId] = (totals[step.routineId] ?? 0) + 1;
      });

      const done: Record<string, number> = {};
      completions
        .filter((completion) => completion.sourceType === 'routine_step')
        .forEach((completion) => {
          const routineId = routineByStep[completion.sourceId];
          if (!routineId) return;
          done[routineId] = (done[routineId] ?? 0) + 1;
        });

      const next: Record<string, RoutineDayProgress> = {};
      Object.entries(totals).forEach(([routineId, total]) => {
        next[routineId] = { done: Math.min(done[routineId] ?? 0, total), total };
      });
      setProgress(next);
    } catch {
      setError(strings.rotinas.loadError);
    } finally {
      setLoading(false);
    }
  }, [routineRepo, completionRepo, dateKey]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void reload();
  }, [reload]);

  return { progress, loading, error, reload };
}
