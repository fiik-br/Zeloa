import { and, asc, eq } from 'drizzle-orm';

import type { Database } from '@/db/database';
import { tasks } from '@/db/schema';
import {
  taskInputSchema,
  taskUpdateSchema,
  type TaskInput,
  type TaskUpdate,
} from '@/db/validation';

import { newId } from './id';

export type Task = typeof tasks.$inferSelect;

export function createTaskRepository(db: Database) {
  async function get(id: string): Promise<Task | null> {
    const rows = await db.select().from(tasks).where(eq(tasks.id, id)).limit(1);
    return rows[0] ?? null;
  }

  async function list(options: { active?: boolean; isPreset?: boolean } = {}): Promise<Task[]> {
    const conditions = [
      options.active === undefined ? undefined : eq(tasks.active, options.active),
      options.isPreset === undefined ? undefined : eq(tasks.isPreset, options.isPreset),
    ].filter((condition): condition is NonNullable<typeof condition> => condition !== undefined);
    const query = db.select().from(tasks).orderBy(asc(tasks.title));
    return query.where(and(...conditions));
  }

  async function listPresets(): Promise<Task[]> {
    return list({ isPreset: true });
  }

  async function create(input: TaskInput): Promise<Task> {
    const value = taskInputSchema.parse(input);
    const id = newId('task');
    await db.insert(tasks).values({ id, createdAt: new Date().toISOString(), ...value });
    const task = await get(id);
    if (!task) throw new Error('Task could not be read after saving');
    return task;
  }

  async function update(id: string, patch: TaskUpdate): Promise<Task> {
    const value = taskUpdateSchema.parse(patch);
    await db.update(tasks).set(value).where(eq(tasks.id, id));
    const task = await get(id);
    if (!task) throw new Error('Task does not exist');
    return task;
  }

  async function setActive(id: string, active: boolean): Promise<Task> {
    return update(id, { active });
  }

  async function remove(id: string): Promise<void> {
    await db.delete(tasks).where(eq(tasks.id, id));
  }

  return { get, list, listPresets, create, update, setActive, delete: remove };
}
