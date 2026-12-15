import { drizzle } from 'drizzle-orm/expo-sqlite';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useEffect, useMemo, useState } from 'react';

import type { Database } from '@/db/database';
import {
  createRoutineRepository,
  type Routine,
  type RoutineStep,
} from '@/db/repositories/routine-repository';
import type { RoutineInput, RoutineStepInput, RoutineUpdate } from '@/db/validation';
import * as schema from '@/db/schema';
import { strings } from '@/i18n/pt-BR';
import { syncReminders } from '@/services/notifications/sync';

export function useRoutines() {
  const sqlite = useSQLiteContext();
  const db = useMemo<Database>(() => drizzle(sqlite, { schema }), [sqlite]);
  const repo = useMemo(() => createRoutineRepository(db), [db]);
  const [routines, setRoutines] = useState<Routine[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    setError(null);
    try {
      setRoutines(await repo.list());
    } catch {
      setError(strings.rotinas.loadError);
    } finally {
      setLoading(false);
    }
  }, [repo]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void reload();
  }, [reload]);

  const resyncReminders = useCallback(async () => {
    try {
      await syncReminders(db);
    } catch {
      // Lembretes são best-effort: nunca bloqueiam o salvamento.
    }
  }, [db]);

  const createRoutine = useCallback(
    async (input: RoutineInput, steps: RoutineStepInput[]): Promise<Routine> => {
      const routine = await repo.create(input);
      await repo.replaceSteps(routine.id, steps);
      await reload();
      await resyncReminders();
      return routine;
    },
    [repo, reload, resyncReminders],
  );

  const updateRoutine = useCallback(
    async (id: string, patch: RoutineUpdate): Promise<Routine> => {
      const routine = await repo.update(id, patch);
      await reload();
      await resyncReminders();
      return routine;
    },
    [repo, reload, resyncReminders],
  );

  const replaceSteps = useCallback(
    async (id: string, steps: RoutineStepInput[]): Promise<RoutineStep[]> => {
      const result = await repo.replaceSteps(id, steps);
      await reload();
      return result;
    },
    [repo, reload],
  );

  const deleteRoutine = useCallback(
    async (id: string): Promise<void> => {
      await repo.delete(id);
      await reload();
      await resyncReminders();
    },
    [repo, reload, resyncReminders],
  );

  const listSteps = useCallback((id: string) => repo.listSteps(id), [repo]);
  const getRoutine = useCallback((id: string) => repo.get(id), [repo]);

  return {
    routines,
    loading,
    error,
    reload,
    createRoutine,
    updateRoutine,
    replaceSteps,
    deleteRoutine,
    listSteps,
    getRoutine,
  };
}
