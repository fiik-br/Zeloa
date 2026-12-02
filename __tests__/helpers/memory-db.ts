import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

import { DatabaseSync, type SQLInputValue } from 'node:sqlite';

import { drizzle } from 'drizzle-orm/sqlite-proxy';

import type { Database } from '@/db/database';
import * as schema from '@/db/schema';

export async function createTestDatabase(): Promise<{ db: Database; close: () => void }> {
  const sqlite = new DatabaseSync(':memory:');
  sqlite.exec('PRAGMA foreign_keys = ON');

  const migrationDirectory = join(process.cwd(), 'src/db/migrations');
  for (const file of readdirSync(migrationDirectory)
    .filter((name) => name.endsWith('.sql'))
    .sort()) {
    sqlite.exec(readFileSync(join(migrationDirectory, file), 'utf8'));
  }

  const db = drizzle(
    async (sql, parameters, method) => {
      const statement = sqlite.prepare(sql);
      const params = parameters as SQLInputValue[];

      if (method === 'run') {
        statement.run(...params);
        return { rows: [] };
      }

      const rows = statement
        .all(...params)
        .map((row) => Object.values(row as Record<string, unknown>));
      if (method === 'get') {
        return { rows: rows[0] ?? [] };
      }
      return { rows };
    },
    { schema },
  );

  return { db, close: () => sqlite.close() };
}
