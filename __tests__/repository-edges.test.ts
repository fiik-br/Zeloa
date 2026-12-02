import {
  createCompletionRepository,
  createHairLogRepository,
  createNotificationRepository,
  createProductRepository,
  createProfileRepository,
  createRoutineRepository,
  createSkinLogRepository,
  createTaskRepository,
} from '@/db/repositories';
import { createTestDatabase } from './helpers/memory-db';

it('covers optional filters, partial updates, history, removal and archival paths', async () => {
  const { db, close } = await createTestDatabase();
  try {
    const profile = createProfileRepository(db);
    await profile.upsert({ name: 'Ana' });
    expect(await profile.update({ name: 'Ana Clara', theme: 'dark' })).toMatchObject({
      name: 'Ana Clara',
      theme: 'dark',
    });

    const products = createProductRepository(db);
    const cleanser = await products.create({ name: 'Limpador', category: 'cleanser' });
    await products.create({ name: 'Sabonete', category: 'cleanser' });
    expect(await products.list({ category: 'cleanser' })).toHaveLength(2);
    expect(await products.list({ category: 'serum' })).toHaveLength(0);
    expect(await products.list({ archived: true })).toHaveLength(0);
    expect(await products.setArchived(cleanser.id, true)).toMatchObject({ archived: true });
    expect(await products.list({ archived: true })).toHaveLength(1);
    expect(await products.setArchived(cleanser.id, false)).toMatchObject({ archived: false });

    const routines = createRoutineRepository(db);
    const routine = await routines.create({ name: 'Manhã', kind: 'skin', period: 'morning' });
    expect(await routines.list({ kind: 'skin', period: 'morning', active: true })).toHaveLength(1);
    expect(await routines.list({ kind: 'hair' })).toHaveLength(0);
    expect(await routines.list({ active: false })).toHaveLength(0);
    await routines.update(routine.id, { active: false });
    expect(await routines.list({ active: false })).toHaveLength(1);

    const tasks = createTaskRepository(db);
    const task = await tasks.create({ title: 'Beber água' });
    expect(await tasks.list({ active: true, isPreset: false })).toHaveLength(1);
    expect(await tasks.list({ active: false })).toHaveLength(0);
    expect(await tasks.setActive(task.id, false)).toMatchObject({ active: false });
    await tasks.delete(task.id);
    expect(await tasks.get(task.id)).toBeNull();

    const completions = createCompletionRepository(db);
    await completions.add({
      date: '2024-01-01',
      sourceType: 'task',
      sourceId: 'a',
      productId: null,
    });
    await completions.add({
      date: '2024-01-02',
      sourceType: 'task',
      sourceId: 'a',
      productId: null,
    });
    await completions.add({
      date: '2024-01-03',
      sourceType: 'habit',
      sourceId: 'b',
      productId: null,
    });
    expect(await completions.listBySource('task', 'a')).toHaveLength(2);
    expect(await completions.listBetween('2024-01-01', '2024-01-02')).toHaveLength(2);
    await completions.clear();
    expect(await completions.listByDate('2024-01-01')).toHaveLength(0);

    const skin = createSkinLogRepository(db);
    await skin.upsert({ date: '2024-01-01', skinScore: 3 });
    await skin.upsert({ date: '2024-01-02', skinScore: 4 });
    expect(await skin.list('2024-01-01', '2024-01-02')).toHaveLength(2);
    expect(await skin.list()).toHaveLength(2);
    await skin.delete('2024-01-01');
    expect(await skin.get('2024-01-01')).toBeNull();

    const hair = createHairLogRepository(db);
    const hairLog = await hair.add({ date: '2024-01-01', treatment: 'lavagem' });
    await hair.add({ date: '2024-01-02', treatment: 'nutricao' });
    expect(await hair.list('2024-01-01', '2024-01-02')).toHaveLength(2);
    await hair.delete(hairLog.id);
    expect(await hair.list()).toHaveLength(1);

    const notifications = createNotificationRepository(db);
    await notifications.upsert({
      id: 'n1',
      sourceType: 'task',
      sourceId: 'a',
      expoNotificationId: 'e1',
    });
    await notifications.upsert({
      id: 'n2',
      sourceType: 'habit',
      sourceId: 'b',
      expoNotificationId: 'e2',
    });
    expect(await notifications.list()).toHaveLength(2);
    expect(await notifications.list('task', 'a')).toHaveLength(1);
    await notifications.delete('n1');
    expect(await notifications.get('n1')).toBeNull();
  } finally {
    close();
  }
});
