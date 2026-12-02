import { and, asc, eq } from 'drizzle-orm';

import type { Database } from '@/db/database';
import { routines, routineSteps, type RoutineKind, type RoutinePeriod } from '@/db/schema';
import {
  routineInputSchema,
  routineStepInputSchema,
  routineUpdateSchema,
  type RoutineInput,
  type RoutineStepInput,
  type RoutineUpdate,
} from '@/db/validation';

import { newId } from './id';

export type Routine = typeof routines.$inferSelect;
export type RoutineStep = typeof routineSteps.$inferSelect;

export function createRoutineRepository(db: Database) {
  async function get(id: string): Promise<Routine | null> {
    const rows = await db.select().from(routines).where(eq(routines.id, id)).limit(1);
    return rows[0] ?? null;
  }

  async function list(
    options: { kind?: RoutineKind; period?: RoutinePeriod; active?: boolean } = {},
  ): Promise<Routine[]> {
    const conditions = [
      options.kind === undefined ? undefined : eq(routines.kind, options.kind),
      options.period === undefined ? undefined : eq(routines.period, options.period),
      options.active === undefined ? undefined : eq(routines.active, options.active),
    ].filter((condition): condition is NonNullable<typeof condition> => condition !== undefined);
    const query = db.select().from(routines).orderBy(asc(routines.name));
    return query.where(and(...conditions));
  }

  async function create(input: RoutineInput): Promise<Routine> {
    const value = routineInputSchema.parse(input);
    const id = newId('routine');
    await db.insert(routines).values({ id, ...value });
    const routine = await get(id);
    if (!routine) throw new Error('Routine could not be read after saving');
    return routine;
  }

  async function update(id: string, patch: RoutineUpdate): Promise<Routine> {
    const value = routineUpdateSchema.parse(patch);
    await db.update(routines).set(value).where(eq(routines.id, id));
    const routine = await get(id);
    if (!routine) throw new Error('Routine does not exist');
    return routine;
  }

  async function listSteps(routineId: string): Promise<RoutineStep[]> {
    return db
      .select()
      .from(routineSteps)
      .where(eq(routineSteps.routineId, routineId))
      .orderBy(asc(routineSteps.position));
  }

  async function replaceSteps(
    routineId: string,
    steps: RoutineStepInput[],
  ): Promise<RoutineStep[]> {
    const values = steps.map((step) => routineStepInputSchema.parse(step));
    await db.delete(routineSteps).where(eq(routineSteps.routineId, routineId));
    for (const step of values) {
      await db.insert(routineSteps).values({ id: newId('step'), routineId, ...step });
    }
    return listSteps(routineId);
  }

  async function remove(id: string): Promise<void> {
    await db.delete(routines).where(eq(routines.id, id));
  }

  return { get, list, create, update, listSteps, replaceSteps, delete: remove };
}
