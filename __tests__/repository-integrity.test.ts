import {
  createCompletionRepository,
  createProfileRepository,
  createRoutineRepository,
  createSkinLogRepository,
  createTaskRepository,
} from '@/db/repositories';
import { createTestDatabase } from './helpers/memory-db';

it('keeps replacement steps atomic, preserves stable ids and removes orphan links', async () => {
  const { db, close } = await createTestDatabase();
  try {
    const routines = createRoutineRepository(db);
    const tasks = createTaskRepository(db);
    const completions = createCompletionRepository(db);
    const routine = await routines.create({ name: 'Noite', kind: 'skin', period: 'night' });
    const task = await tasks.create({ title: 'Tarefa' });
    await routines.replaceSteps(routine.id, [
      { id: 'step-a', title: 'A', position: 0 },
      { id: 'step-b', title: 'B', position: 1 },
    ]);
    await completions.add({
      date: '2024-01-01',
      sourceType: 'routine_step',
      sourceId: 'step-a',
      productId: null,
    });

    await expect(
      routines.replaceSteps(routine.id, [
        { id: 'step-a', title: 'A editada', position: 0 },
        { id: 'step-c', title: 'C', position: 1, productId: 'product-does-not-exist' },
      ]),
    ).rejects.toThrow();

    expect((await routines.listSteps(routine.id)).map((step) => step.id)).toEqual([
      'step-a',
      'step-b',
    ]);
    expect((await routines.listSteps(routine.id)).find((step) => step.id === 'step-a')?.title).toBe(
      'A',
    );

    await routines.replaceSteps(routine.id, [{ id: 'step-a', title: 'A editada', position: 0 }]);
    expect(await completions.listBySource('routine_step', 'step-a')).toHaveLength(1);
    expect(await completions.listBySource('routine_step', 'step-b')).toHaveLength(0);

    await completions.add({
      date: '2024-01-01',
      sourceType: 'task',
      sourceId: task.id,
      productId: null,
    });
    await tasks.delete(task.id);
    expect(await completions.listBySource('task', task.id)).toHaveLength(0);

    await routines.delete(routine.id);
    expect(await completions.listBySource('routine_step', 'step-a')).toHaveLength(0);
  } finally {
    close();
  }
});

it('does not reset profile fields on upsert or wipe fields on empty patches', async () => {
  const { db, close } = await createTestDatabase();
  try {
    const profile = createProfileRepository(db);
    const routines = createRoutineRepository(db);
    const tasks = createTaskRepository(db);
    const skin = createSkinLogRepository(db);

    await profile.upsert({
      name: 'Ana',
      skinType: 'oily',
      skinConcerns: ['acne'],
      morningTime: '06:00',
      nightTime: '23:00',
      onboardingDone: true,
    });
    expect(await profile.upsert({ name: 'Ana Clara' })).toMatchObject({
      name: 'Ana Clara',
      skinType: 'oily',
      skinConcerns: ['acne'],
      morningTime: '06:00',
      nightTime: '23:00',
      onboardingDone: true,
    });
    expect(await profile.update({})).toMatchObject({ name: 'Ana Clara', skinType: 'oily' });

    const routine = await routines.create({
      name: 'Manhã',
      kind: 'skin',
      period: 'morning',
      active: false,
    });
    expect(await routines.update(routine.id, {})).toMatchObject({ name: 'Manhã', active: false });
    const task = await tasks.create({ title: 'Água', description: 'Sem pressa' });
    expect(await tasks.update(task.id, {})).toMatchObject({
      title: 'Água',
      description: 'Sem pressa',
    });

    await skin.upsert({ date: '2024-01-01', skinScore: 4, notes: 'Boa' });
    expect(await skin.upsert({ date: '2024-01-01' })).toMatchObject({ skinScore: 4, notes: 'Boa' });
  } finally {
    close();
  }
});

it('normalizes completion timestamps to UTC and orders by instant', async () => {
  const { db, close } = await createTestDatabase();
  try {
    const completions = createCompletionRepository(db);
    await completions.add({
      date: '2024-01-01',
      sourceType: 'task',
      sourceId: 'later',
      completedAt: '2024-01-01T00:30:00Z',
    });
    await completions.add({
      date: '2024-01-01',
      sourceType: 'task',
      sourceId: 'earlier',
      completedAt: '2024-01-01T01:00:00+02:00',
    });

    const rows = await completions.listByDate('2024-01-01');
    expect(rows.map((row) => row.sourceId)).toEqual(['earlier', 'later']);
    expect(rows[0].completedAt).toBe('2023-12-31T23:00:00.000Z');
  } finally {
    close();
  }
});
