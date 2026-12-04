import type { Routine } from '@/db/repositories/routine-repository';
import type { RoutinePeriod, TimeOfDay } from '@/db/schema';
import {
  isRoutineDueOn,
  periodToTimeOfDay,
  sortToday,
  toTimeOfDay,
  type TodayItem,
} from '@/utils/routine';

function makeRoutine(overrides: Partial<Routine> = {}): Routine {
  return {
    id: 'r',
    name: 'x',
    kind: 'skin',
    period: 'morning',
    daysOfWeek: [],
    reminderTime: null,
    accent: 'lavanda',
    icon: 'sparkles',
    active: true,
    ...overrides,
  };
}

it('inactive not due', () => {
  expect(isRoutineDueOn(makeRoutine({ active: false }), new Date(2026, 11, 2))).toBe(false);
});

it('empty daysOfWeek every day', () => {
  expect(isRoutineDueOn(makeRoutine(), new Date(2026, 11, 6))).toBe(true);
});

it('daysOfWeek filters', () => {
  expect(isRoutineDueOn(makeRoutine({ daysOfWeek: [1] }), new Date(2026, 11, 6))).toBe(false); // domingo
  expect(isRoutineDueOn(makeRoutine({ daysOfWeek: [0] }), new Date(2026, 11, 6))).toBe(true); // domingo
});

it('weekly requires daysOfWeek', () => {
  expect(
    isRoutineDueOn(makeRoutine({ period: 'weekly', daysOfWeek: [] }), new Date(2026, 11, 6)),
  ).toBe(false);
  expect(
    isRoutineDueOn(makeRoutine({ period: 'weekly', daysOfWeek: [0] }), new Date(2026, 11, 6)),
  ).toBe(true);
});

it('toTimeOfDay fallback', () => {
  expect(toTimeOfDay('morning')).toBe('morning');
  expect(toTimeOfDay('bogus')).toBe('any');
});

it('periodToTimeOfDay maps', () => {
  const cases: [RoutinePeriod, TimeOfDay][] = [
    ['morning', 'morning'],
    ['night', 'night'],
    ['weekly', 'any'],
  ];
  for (const [period, expected] of cases) expect(periodToTimeOfDay(period)).toBe(expected);
});

it('sortToday orders by time then title pt-BR', () => {
  const item = (overrides: Partial<TodayItem>): TodayItem => ({
    kind: 'task',
    sourceType: 'task',
    sourceId: 's',
    title: 'x',
    timeOfDay: 'any',
    done: false,
    ...overrides,
  });
  const items = [
    item({ title: 'b', timeOfDay: 'night' }),
    item({ title: 'a', timeOfDay: 'morning' }),
    item({ title: 'a', timeOfDay: 'morning' }),
    item({ title: 'z', timeOfDay: 'any' }),
  ];
  const sorted = [...items].sort(sortToday);
  expect(sorted[0].timeOfDay).toBe('morning');
  expect(sorted[sorted.length - 1].timeOfDay).toBe('any');
});
