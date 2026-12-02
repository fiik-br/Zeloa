import { and, eq } from 'drizzle-orm';

import type { Database } from '@/db/database';
import { notificationMap, type NotificationSourceType } from '@/db/schema';
import { notificationInputSchema, type NotificationInput } from '@/db/validation';

export type NotificationMap = typeof notificationMap.$inferSelect;

export function createNotificationRepository(db: Database) {
  async function get(id: string): Promise<NotificationMap | null> {
    const rows = await db.select().from(notificationMap).where(eq(notificationMap.id, id)).limit(1);
    return rows[0] ?? null;
  }

  async function upsert(input: NotificationInput): Promise<NotificationMap> {
    const value = notificationInputSchema.parse(input);
    await db
      .insert(notificationMap)
      .values(value)
      .onConflictDoUpdate({ target: notificationMap.id, set: value });
    const notification = await get(value.id);
    if (!notification) throw new Error('Notification could not be read after saving');
    return notification;
  }

  async function list(
    sourceType?: NotificationSourceType,
    sourceId?: string,
  ): Promise<NotificationMap[]> {
    const query = db.select().from(notificationMap);
    if (sourceType && sourceId) {
      return query.where(
        and(eq(notificationMap.sourceType, sourceType), eq(notificationMap.sourceId, sourceId)),
      );
    }
    return query;
  }

  async function deleteBySource(
    sourceType: NotificationSourceType,
    sourceId: string,
  ): Promise<void> {
    await db
      .delete(notificationMap)
      .where(
        and(eq(notificationMap.sourceType, sourceType), eq(notificationMap.sourceId, sourceId)),
      );
  }

  async function remove(id: string): Promise<void> {
    await db.delete(notificationMap).where(eq(notificationMap.id, id));
  }

  return { get, upsert, list, deleteBySource, delete: remove };
}
