import { and, asc, eq, gte, lte } from 'drizzle-orm';

import type { Database } from '@/db/database';
import { skinLogs } from '@/db/schema';
import { skinLogUpsertSchema, type SkinLogUpsert } from '@/db/validation';

import { newId } from './id';

export type SkinLog = typeof skinLogs.$inferSelect;

export function createSkinLogRepository(db: Database) {
  async function get(date: string): Promise<SkinLog | null> {
    const rows = await db.select().from(skinLogs).where(eq(skinLogs.date, date)).limit(1);
    return rows[0] ?? null;
  }

  async function upsert(input: SkinLogUpsert): Promise<SkinLog> {
    const value = skinLogUpsertSchema.parse(input);
    const changes = Object.fromEntries(
      Object.entries(value).filter(
        ([key, fieldValue]) => key !== 'date' && fieldValue !== undefined,
      ),
    ) as Partial<Omit<SkinLogUpsert, 'date'>>;
    const hasChanges = Object.keys(changes).length > 0;
    const insertValue = {
      skinScore: 3,
      pimpleCount: 0,
      oiliness: 3,
      dryness: 3,
      sleepHours: 0,
      waterMl: 0,
      stress: 3,
      cycleNote: null,
      notes: '',
      photoUri: null,
      ...changes,
    };
    const query = db
      .insert(skinLogs)
      .values({ id: newId('skin-log'), date: value.date, ...insertValue });

    if (hasChanges) {
      await query.onConflictDoUpdate({ target: skinLogs.date, set: changes });
    } else {
      await query.onConflictDoNothing({ target: skinLogs.date });
    }

    const log = await get(value.date);
    if (!log) throw new Error('Skin log could not be read after saving');
    return log;
  }

  async function list(startDate?: string, endDate?: string): Promise<SkinLog[]> {
    const query = db.select().from(skinLogs).orderBy(asc(skinLogs.date));
    if (startDate && endDate) {
      return query.where(and(gte(skinLogs.date, startDate), lte(skinLogs.date, endDate)));
    }
    return query;
  }

  async function remove(date: string): Promise<void> {
    await db.delete(skinLogs).where(eq(skinLogs.date, date));
  }

  return { get, upsert, list, delete: remove };
}
