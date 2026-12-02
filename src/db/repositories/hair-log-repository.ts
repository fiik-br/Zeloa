import { asc, eq, gte, lte, and } from 'drizzle-orm';

import type { Database } from '@/db/database';
import { hairLogs } from '@/db/schema';
import { hairLogInputSchema, type HairLogInput } from '@/db/validation';

import { newId } from './id';

export type HairLog = typeof hairLogs.$inferSelect;

export function createHairLogRepository(db: Database) {
  async function add(input: HairLogInput): Promise<HairLog> {
    const value = hairLogInputSchema.parse(input);
    const id = newId('hair-log');
    await db.insert(hairLogs).values({ id, ...value });
    const rows = await db.select().from(hairLogs).where(eq(hairLogs.id, id)).limit(1);
    const log = rows[0];
    if (!log) throw new Error('Hair log could not be read after saving');
    return log;
  }

  async function list(startDate?: string, endDate?: string): Promise<HairLog[]> {
    const query = db.select().from(hairLogs).orderBy(asc(hairLogs.date), asc(hairLogs.id));
    if (startDate && endDate) {
      return query.where(and(gte(hairLogs.date, startDate), lte(hairLogs.date, endDate)));
    }
    return query;
  }

  async function remove(id: string): Promise<void> {
    await db.delete(hairLogs).where(eq(hairLogs.id, id));
  }

  return { add, list, delete: remove };
}
