import type { Task } from '@/db/repositories/task-repository';
import { isDueOn } from '@/utils/recurrence';

function makeTask(overrides: Partial<Task> = {}): Task {
  return {
    id: 't',
    title: 'x',
    description: '',
    category: 'habit',
    recurrenceType: 'daily',
    recurrenceConfig: {},
    timeOfDay: 'any',
    reminderTime: null,
    active: true,
    isPreset: false,
    createdAt: new Date(2026, 0, 1).toISOString(),
    ...overrides,
  };
}

it('inactive is not due', () => {
  expect(isDueOn(new Date(2026, 11, 2), makeTask({ active: false }))).toBe(false);
});

it('daily always due', () => {
  expect(isDueOn(new Date(2026, 11, 2), makeTask({ recurrenceType: 'daily' }))).toBe(true);
});

it('weekdays excludes weekend', () => {
  const t = makeTask({ recurrenceType: 'weekdays' });
  expect(isDueOn(new Date(2026, 11, 6), t)).toBe(false); // sábado
  expect(isDueOn(new Date(2026, 11, 3), t)).toBe(true); // quarta
});

it('once only on created day', () => {
  const t = makeTask({ recurrenceType: 'once', createdAt: new Date(2026, 0, 1).toISOString() });
  expect(isDueOn(new Date(2026, 0, 1, 12), t)).toBe(true);
  expect(isDueOn(new Date(2026, 0, 2, 12), t)).toBe(false);
});

it('every_n_days uses everyNDays anchored on createdAt', () => {
  const t = makeTask({ recurrenceType: 'every_n_days', recurrenceConfig: { everyNDays: 3 } });
  expect(isDueOn(new Date(2026, 0, 1), t)).toBe(true); // dia 0
  expect(isDueOn(new Date(2026, 0, 3), t)).toBe(false); // dia 2
  expect(isDueOn(new Date(2026, 0, 4), t)).toBe(true); // dia 3
});

it('every_n_days defaults to 1', () => {
  const t = makeTask({ recurrenceType: 'every_n_days', recurrenceConfig: {} });
  expect(isDueOn(new Date(2026, 0, 5), t)).toBe(true);
});

it('every_n_days invalid everyNDays defaults to 1', () => {
  const t = makeTask({ recurrenceType: 'every_n_days', recurrenceConfig: { everyNDays: 0 } });
  expect(isDueOn(new Date(2026, 0, 5), t)).toBe(true);
  const t2 = makeTask({
    recurrenceType: 'every_n_days',
    recurrenceConfig: { everyNDays: 'x' as unknown as number },
  });
  expect(isDueOn(new Date(2026, 0, 5), t2)).toBe(true);
});

it('monthly matches dayOfMonth', () => {
  const t = makeTask({ recurrenceType: 'monthly', createdAt: new Date(2026, 0, 1).toISOString() });
  expect(isDueOn(new Date(2026, 11, 1), t)).toBe(true);
  expect(isDueOn(new Date(2026, 11, 2), t)).toBe(false);
});

it('monthly honors recurrenceConfig.dayOfMonth', () => {
  const t = makeTask({ recurrenceType: 'monthly', recurrenceConfig: { dayOfMonth: 15 } });
  expect(isDueOn(new Date(2026, 11, 15), t)).toBe(true);
  expect(isDueOn(new Date(2026, 11, 1), t)).toBe(false);
});
