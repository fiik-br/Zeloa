import { drizzle } from 'drizzle-orm/expo-sqlite';
import { migrate } from 'drizzle-orm/expo-sqlite/migrator';
import type { SQLiteDatabase } from 'expo-sqlite';
import { Platform } from 'react-native';

import type { Database } from './database';
import migrations from './migrations/migrations';
import * as schema from './schema';
import { seedDatabase } from './seeds';

export async function initializeDatabase(sqlite: SQLiteDatabase): Promise<Database> {
  await sqlite.execAsync('PRAGMA foreign_keys = ON;');
  const foreignKeys = await sqlite.getFirstAsync<{ foreign_keys: number }>('PRAGMA foreign_keys');
  if (foreignKeys?.foreign_keys !== 1) throw new Error('SQLite foreign keys could not be enabled');

  await sqlite.execAsync('PRAGMA journal_mode = WAL;');
  if (Platform.OS !== 'web') {
    const journal = await sqlite.getFirstAsync<{ journal_mode: string }>('PRAGMA journal_mode');
    if (journal?.journal_mode.toLowerCase() !== 'wal')
      throw new Error('SQLite WAL mode could not be enabled');
  }

  const db = drizzle(sqlite, { schema });
  await migrate(db, migrations);
  await seedDatabase(db);
  return db;
}
