import { drizzle } from 'drizzle-orm/expo-sqlite';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useEffect, useMemo, useState } from 'react';

import type { Database } from '@/db/database';
import { createTaskRepository, type Task } from '@/db/repositories/task-repository';
import type { TaskInput, TaskUpdate } from '@/db/validation';
import * as schema from '@/db/schema';
import { strings } from '@/i18n/pt-BR';
import { syncReminders } from '@/services/notifications/sync';

export function useTasks() {
  const sqlite = useSQLiteContext();
  const db = useMemo<Database>(() => drizzle(sqlite, { schema }), [sqlite]);
  const repo = useMemo(() => createTaskRepository(db), [db]);
  const [items, setItems] = useState<Task[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const reload = useCallback(async () => {
    setError(null);
    try {
      setItems(await repo.list({ active: true }));
    } catch {
      setError(strings.tarefas.loadError);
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

  const createTask = useCallback(
    async (input: TaskInput): Promise<Task> => {
      const task = await repo.create(input);
      await reload();
      await resyncReminders();
      return task;
    },
    [repo, reload, resyncReminders],
  );

  const updateTask = useCallback(
    async (id: string, patch: TaskUpdate): Promise<Task> => {
      const task = await repo.update(id, patch);
      await reload();
      await resyncReminders();
      return task;
    },
    [repo, reload, resyncReminders],
  );

  const setActive = useCallback(
    async (id: string, active: boolean): Promise<Task> => {
      const task = await repo.setActive(id, active);
      await reload();
      return task;
    },
    [repo, reload],
  );

  const deleteTask = useCallback(
    async (id: string): Promise<void> => {
      await repo.delete(id);
      await reload();
      await resyncReminders();
    },
    [repo, reload, resyncReminders],
  );

  const tasks = useMemo(() => items.filter((t) => t.category !== 'habit'), [items]);
  const habits = useMemo(() => items.filter((t) => t.category === 'habit'), [items]);

  return { tasks, habits, loading, error, reload, createTask, updateTask, setActive, deleteTask };
}
