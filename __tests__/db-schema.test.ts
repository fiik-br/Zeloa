import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

import { DatabaseSync } from 'node:sqlite';

const migrationDirectory = join(process.cwd(), 'src/db/migrations');

it('applies every generated migration to a clean in-memory SQLite database', () => {
  const database = new DatabaseSync(':memory:');
  database.exec('PRAGMA foreign_keys = ON');

  const migrationFiles = readdirSync(migrationDirectory)
    .filter((file) => file.endsWith('.sql'))
    .sort();

  expect(migrationFiles.length).toBeGreaterThan(0);
  for (const file of migrationFiles) {
    database.exec(readFileSync(join(migrationDirectory, file), 'utf8'));
  }

  const tables = database
    .prepare(
      "SELECT name FROM sqlite_master WHERE type = 'table' AND name NOT LIKE 'sqlite_%' ORDER BY name",
    )
    .all()
    .map((row) => (row as { name: string }).name);

  expect(tables).toEqual(
    expect.arrayContaining([
      'user_profile',
      'products',
      'routines',
      'routine_steps',
      'tasks',
      'completions',
      'skin_logs',
      'hair_logs',
      'notification_map',
    ]),
  );

  const indexes = database
    .prepare("SELECT name FROM sqlite_master WHERE type = 'index' AND name NOT LIKE 'sqlite_%'")
    .all()
    .map((row) => (row as { name: string }).name);
  expect(indexes).toEqual(
    expect.arrayContaining(['completions_date_idx', 'completions_source_idx']),
  );
  database.close();
});
