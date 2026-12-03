import { createRoutineRepository } from '@/db/repositories';
import { routineInputSchema, routineUpdateSchema } from '@/db/validation';
import { createTestDatabase } from './helpers/memory-db';

const baseRoutine = {
  name: 'Pele da manhã',
  kind: 'skin' as const,
  period: 'morning' as const,
  daysOfWeek: [],
  reminderTime: null,
  active: true,
};

it('applies the default accent and icon to new routines', async () => {
  const { db, close } = await createTestDatabase();
  const repo = createRoutineRepository(db);

  const routine = await repo.create(baseRoutine);

  expect(routine.accent).toBe('lavanda');
  expect(routine.icon).toBe('sparkles');
  close();
});

it('stores the accent and icon chosen for a routine', async () => {
  const { db, close } = await createTestDatabase();
  const repo = createRoutineRepository(db);

  const routine = await repo.create({ ...baseRoutine, accent: 'salvia', icon: 'leaf' });

  expect(routine.accent).toBe('salvia');
  expect(routine.icon).toBe('leaf');

  const updated = await repo.update(routine.id, { accent: 'ceu' });
  expect(updated.accent).toBe('ceu');
  expect(updated.icon).toBe('leaf');
  close();
});

it('rejects unknown accents and icons', () => {
  expect(routineInputSchema.safeParse({ ...baseRoutine, accent: 'neon' }).success).toBe(false);
  expect(routineInputSchema.safeParse({ ...baseRoutine, icon: 'rocket' }).success).toBe(false);
  expect(routineUpdateSchema.safeParse({ accent: 'rosa' }).success).toBe(true);
  expect(routineUpdateSchema.safeParse({ icon: 'sun' }).success).toBe(true);
});

it('keeps existing rows valid after the style migration', async () => {
  const { db, close } = await createTestDatabase();
  const repo = createRoutineRepository(db);

  const routine = await repo.create({ ...baseRoutine, accent: 'pessego', icon: 'sun' });
  const found = await repo.get(routine.id);

  expect(found?.accent).toBe('pessego');
  expect(found?.icon).toBe('sun');
  close();
});
