import { eq } from 'drizzle-orm';

import type { Database } from '@/db/database';
import { userProfile } from '@/db/schema';
import {
  profileInputSchema,
  profileUpdateSchema,
  type ProfileInput,
  type ProfileUpdate,
} from '@/db/validation';

export const USER_PROFILE_ID = 'local-user';
export type UserProfile = typeof userProfile.$inferSelect;

export function createProfileRepository(db: Database) {
  async function get(): Promise<UserProfile | null> {
    const rows = await db
      .select()
      .from(userProfile)
      .where(eq(userProfile.id, USER_PROFILE_ID))
      .limit(1);
    return rows[0] ?? null;
  }

  async function upsert(input: ProfileInput): Promise<UserProfile> {
    const value = profileInputSchema.parse(input);
    const changes = profileUpdateSchema.parse(input);
    const createdAt = new Date().toISOString();
    await db
      .insert(userProfile)
      .values({ id: USER_PROFILE_ID, createdAt, ...value })
      .onConflictDoUpdate({ target: userProfile.id, set: changes });
    const profile = await get();
    if (!profile) throw new Error('Profile could not be read after saving');
    return profile;
  }

  async function update(patch: ProfileUpdate): Promise<UserProfile> {
    const value = profileUpdateSchema.parse(patch);
    const hasChanges = Object.entries(value).some(([, fieldValue]) => fieldValue !== undefined);

    const current = await get();
    if (!current) throw new Error('Profile does not exist');
    if (!hasChanges) return current;

    await db.update(userProfile).set(value).where(eq(userProfile.id, USER_PROFILE_ID));
    const profile = await get();
    if (!profile) throw new Error('Profile does not exist');
    return profile;
  }

  return { get, upsert, update };
}
