import { and, asc, eq, gte, lte } from 'drizzle-orm';

import type { Database } from '@/db/database';
import { completions, type CompletionSourceType } from '@/db/schema';
import { completionInputSchema, type CompletionInput } from '@/db/validation';

import { newId } from './id';

export type Completion = typeof completions.$inferSelect;

export function createCompletionRepository(db: Database) {
  async function add(input: CompletionInput): Promise<Completion> {
    const value = completionInputSchema.parse(input);
    const completedAt = new Date(value.completedAt ?? Date.now()).toISOString();
    await db
      .insert(completions)
      .values({ id: newId('completion'), ...value, completedAt })
      .onConflictDoUpdate({
        target: [completions.date, completions.sourceType, completions.sourceId],
        set: { productId: value.productId, completedAt },
      });

    const rows = await db
      .select()
      .from(completions)
      .where(
        and(
          eq(completions.date, value.date),
          eq(completions.sourceType, value.sourceType),
          eq(completions.sourceId, value.sourceId),
        ),
      )
      .limit(1);
    const completion = rows[0];
    if (!completion) throw new Error('Completion could not be read after saving');
    return completion;
  }

  async function listByDate(date: string): Promise<Completion[]> {
    return db
      .select()
      .from(completions)
      .where(eq(completions.date, date))
      .orderBy(asc(completions.completedAt));
  }

  async function listBetween(startDate: string, endDate: string): Promise<Completion[]> {
    return db
      .select()
      .from(completions)
      .where(and(gte(completions.date, startDate), lte(completions.date, endDate)))
      .orderBy(asc(completions.date), asc(completions.completedAt));
  }

  async function listBySource(
    sourceType: CompletionSourceType,
    sourceId: string,
  ): Promise<Completion[]> {
    return db
      .select()
      .from(completions)
      .where(and(eq(completions.sourceType, sourceType), eq(completions.sourceId, sourceId)))
      .orderBy(asc(completions.date));
  }

  async function has(
    date: string,
    sourceType: CompletionSourceType,
    sourceId: string,
  ): Promise<boolean> {
    const rows = await db
      .select({ id: completions.id })
      .from(completions)
      .where(
        and(
          eq(completions.date, date),
          eq(completions.sourceType, sourceType),
          eq(completions.sourceId, sourceId),
        ),
      )
      .limit(1);
    return rows.length > 0;
  }

  async function remove(
    date: string,
    sourceType: CompletionSourceType,
    sourceId: string,
  ): Promise<void> {
    await db
      .delete(completions)
      .where(
        and(
          eq(completions.date, date),
          eq(completions.sourceType, sourceType),
          eq(completions.sourceId, sourceId),
        ),
      );
  }

  async function clear(): Promise<void> {
    await db.delete(completions);
  }

  return { add, listByDate, listBetween, listBySource, has, remove, clear };
}
