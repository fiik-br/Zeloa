import { drizzle } from 'drizzle-orm/expo-sqlite';
import { migrate } from 'drizzle-orm/expo-sqlite/migrator';
import type { SQLiteDatabase } from 'expo-sqlite';

import migrations from './migrations/migrations';
import * as schema from './schema';
import { seedDatabase } from './seeds';

export async function initializeDatabase(sqlite: SQLiteDatabase): Promise<void> {
  await sqlite.execAsync('PRAGMA foreign_keys = ON; PRAGMA journal_mode = WAL;');
  const db = drizzle(sqlite, { schema });
  await migrate(db, migrations);
  await seedDatabase(db);
}
