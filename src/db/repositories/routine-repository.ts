import { and, asc, eq } from 'drizzle-orm';

import type { Database } from '@/db/database';
import {
  completions,
  notificationMap,
  routines,
  routineSteps,
  type RoutineKind,
  type RoutinePeriod,
} from '@/db/schema';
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
    const hasChanges = Object.entries(value).some(([, fieldValue]) => fieldValue !== undefined);

    if (hasChanges) await db.update(routines).set(value).where(eq(routines.id, id));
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

  /** Etapas de todas as rotinas com a rotina dona de cada uma. */
  async function listStepOwners(): Promise<{ id: string; routineId: string }[]> {
    return db
      .select({ id: routineSteps.id, routineId: routineSteps.routineId })
      .from(routineSteps)
      .orderBy(asc(routineSteps.position));
  }

  async function replaceSteps(
    routineId: string,
    steps: RoutineStepInput[],
  ): Promise<RoutineStep[]> {
    const values = steps.map((step) => routineStepInputSchema.parse(step));
    const normalized = values.map((step, position) => ({
      ...step,
      id: step.id ?? `${routineId}_step_${position}`,
      position: step.position ?? position,
    }));

    await db.transaction(async (tx) => {
      const existing = await tx
        .select({ id: routineSteps.id })
        .from(routineSteps)
        .where(eq(routineSteps.routineId, routineId));
      const keptIds = new Set(normalized.map((step) => step.id));
      const removedIds = existing.map((step) => step.id).filter((id) => !keptIds.has(id));

      await tx.delete(routineSteps).where(eq(routineSteps.routineId, routineId));
      for (const step of normalized) {
        await tx.insert(routineSteps).values({ routineId, ...step });
      }

      for (const removedId of removedIds) {
        await tx
          .delete(completions)
          .where(
            and(eq(completions.sourceType, 'routine_step'), eq(completions.sourceId, removedId)),
          );
        await tx
          .delete(notificationMap)
          .where(
            and(
              eq(notificationMap.sourceType, 'routine_step'),
              eq(notificationMap.sourceId, removedId),
            ),
          );
      }
    });

    return listSteps(routineId);
  }

  async function remove(id: string): Promise<void> {
    await db.transaction(async (tx) => {
      const steps = await tx
        .select({ id: routineSteps.id })
        .from(routineSteps)
        .where(eq(routineSteps.routineId, id));
      for (const step of steps) {
        await tx
          .delete(completions)
          .where(
            and(eq(completions.sourceType, 'routine_step'), eq(completions.sourceId, step.id)),
          );
        await tx
          .delete(notificationMap)
          .where(
            and(
              eq(notificationMap.sourceType, 'routine_step'),
              eq(notificationMap.sourceId, step.id),
            ),
          );
      }
      await tx
        .delete(notificationMap)
        .where(and(eq(notificationMap.sourceType, 'routine'), eq(notificationMap.sourceId, id)));
      await tx.delete(routines).where(eq(routines.id, id));
    });
  }

  return {
    get,
    list,
    create,
    update,
    listSteps,
    listStepOwners,
    replaceSteps,
    delete: remove,
  };
}
