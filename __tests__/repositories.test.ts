import { habits, routineTemplates, tips, conflictRules } from '@/content';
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
import { seedDatabase } from '@/db/seeds';
import { createTestDatabase } from './helpers/memory-db';

it('creates and reads every kind of local record', async () => {
  const { db, close } = await createTestDatabase();
  await seedDatabase(db);

  const profileRepo = createProfileRepository(db);
  await profileRepo.upsert({
    name: 'Ana',
    skinType: 'combination',
    skinConcerns: ['acne', 'oiliness'],
    hairType: 'wavy',
    goals: ['sleep'],
    morningTime: '07:00',
    nightTime: '22:00',
    theme: 'system',
    onboardingDone: true,
  });
  expect(await profileRepo.get()).toMatchObject({
    name: 'Ana',
    skinType: 'combination',
    onboardingDone: true,
  });

  const productRepo = createProductRepository(db);
  const product = await productRepo.create({
    name: 'Limpador',
    brand: 'Marca',
    category: 'cleanser',
    activeIngredients: ['água'],
    openedAt: '2024-01-31',
    paoMonths: 3,
    notes: '',
    photoUri: null,
    archived: false,
  });
  expect(product.expiresAt).toBe('2024-04-30');
  expect(await productRepo.get(product.id)).toMatchObject({
    name: 'Limpador',
    activeIngredients: ['água'],
  });
  const updatedProduct = await productRepo.update(product.id, {
    openedAt: '2024-02-29',
    paoMonths: 12,
  });
  expect(updatedProduct.expiresAt).toBe('2025-02-28');
  expect((await productRepo.list()).length).toBe(1);

  const routineRepo = createRoutineRepository(db);
  const routine = await routineRepo.create({
    name: 'Noite',
    kind: 'skin',
    period: 'night',
    daysOfWeek: [1, 3, 5],
    reminderTime: '21:00',
    active: true,
  });
  await routineRepo.replaceSteps(routine.id, [
    {
      title: 'Limpar',
      instruction: 'Sem esfregar',
      productId: product.id,
      waitSeconds: 30,
      position: 1,
    },
    { title: 'Hidratar', instruction: 'Camada fina', productId: null, waitSeconds: 0, position: 0 },
  ]);
  expect((await routineRepo.listSteps(routine.id)).map((step) => step.title)).toEqual([
    'Hidratar',
    'Limpar',
  ]);
  expect(await routineRepo.update(routine.id, { name: 'Rotina noturna' })).toMatchObject({
    name: 'Rotina noturna',
  });

  const taskRepo = createTaskRepository(db);
  const task = await taskRepo.create({
    title: 'Trocar fronha',
    description: '',
    category: 'habit',
    recurrenceType: 'every_n_days',
    recurrenceConfig: { everyNDays: 7 },
    timeOfDay: 'morning',
    reminderTime: '09:00',
    active: true,
    isPreset: false,
  });
  expect(await taskRepo.get(task.id)).toMatchObject({
    title: 'Trocar fronha',
    recurrenceConfig: { everyNDays: 7 },
  });
  expect(await taskRepo.update(task.id, { title: 'Trocar lençóis' })).toMatchObject({
    title: 'Trocar lençóis',
  });

  const completionRepo = createCompletionRepository(db);
  await completionRepo.add({
    date: '2024-01-01',
    sourceType: 'task',
    sourceId: task.id,
    productId: null,
  });
  await completionRepo.add({
    date: '2024-01-01',
    sourceType: 'task',
    sourceId: task.id,
    productId: null,
  });
  expect((await completionRepo.listByDate('2024-01-01')).length).toBe(1);
  expect(await completionRepo.has('2024-01-01', 'task', task.id)).toBe(true);
  await completionRepo.remove('2024-01-01', 'task', task.id);
  expect(await completionRepo.has('2024-01-01', 'task', task.id)).toBe(false);

  const skinRepo = createSkinLogRepository(db);
  await skinRepo.upsert({
    date: '2024-01-01',
    skinScore: 4,
    pimpleCount: 1,
    oiliness: 2,
    dryness: 1,
    sleepHours: 8,
    waterMl: 2000,
    stress: 2,
    cycleNote: null,
    notes: 'Boa',
    photoUri: null,
  });
  await skinRepo.upsert({ date: '2024-01-01', skinScore: 5, notes: 'Melhor' });
  expect(await skinRepo.get('2024-01-01')).toMatchObject({
    skinScore: 5,
    notes: 'Melhor',
    sleepHours: 8,
  });

  const hairRepo = createHairLogRepository(db);
  await hairRepo.add({ date: '2024-01-01', treatment: 'hidratacao', notes: '' });
  expect(await hairRepo.list('2024-01-01')).toHaveLength(1);

  const notificationRepo = createNotificationRepository(db);
  await notificationRepo.upsert({
    id: 'notification-1',
    sourceType: 'task',
    sourceId: task.id,
    expoNotificationId: 'expo-1',
  });
  expect(await notificationRepo.get('notification-1')).toMatchObject({
    expoNotificationId: 'expo-1',
  });
  await notificationRepo.deleteBySource('task', task.id);
  expect(await notificationRepo.list()).toHaveLength(0);

  await taskRepo.delete(task.id);
  await routineRepo.delete(routine.id);
  expect(await routineRepo.listSteps(routine.id)).toHaveLength(0);
  await productRepo.delete(product.id);
  expect(await productRepo.list()).toHaveLength(0);

  close();
});

it('seeds anti-acne habits, routine templates, tips and conflict rules without duplicating presets', async () => {
  const { db, close } = await createTestDatabase();
  await seedDatabase(db);
  await seedDatabase(db);

  const taskRepo = createTaskRepository(db);
  expect(await taskRepo.listPresets()).toHaveLength(habits.length);
  expect(habits).toHaveLength(9);
  expect(routineTemplates.length).toBeGreaterThanOrEqual(3);
  expect(tips.length).toBeGreaterThan(0);
  expect(conflictRules.length).toBeGreaterThan(0);
  const routineRepo = createRoutineRepository(db);
  const seededTemplates = await routineRepo.list({ active: false });
  expect(seededTemplates).toHaveLength(routineTemplates.length);
  expect(await routineRepo.listSteps(routineTemplates[0].id)).toHaveLength(
    routineTemplates[0].steps.length,
  );
  close();
});
