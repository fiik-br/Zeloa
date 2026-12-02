import { daysBetween, parseLocalDateKey, toLocalDateKey, todayLocalDateKey } from '@/utils/date';

it('formats local YYYY-MM-DD', () => {
  expect(toLocalDateKey(new Date(2026, 11, 2, 23, 30))).toBe('2026-12-02');
});

it('today key uses local date', () => {
  expect(todayLocalDateKey()).toMatch(/^\d{4}-\d{2}-\d{2}$/);
});

it('computes calendar days between', () => {
  expect(daysBetween(new Date(2026, 11, 1), new Date(2026, 11, 3))).toBe(2);
  expect(daysBetween(new Date(2026, 11, 3), new Date(2026, 11, 1))).toBe(-2);
});

it('parses incomplete local date key', () => {
  const d = parseLocalDateKey('2026');
  expect([d.getFullYear(), d.getMonth(), d.getDate()]).toEqual([2026, 0, 1]);
});

it('parses local date key', () => {
  const d = parseLocalDateKey('2026-12-02');
  expect([d.getFullYear(), d.getMonth(), d.getDate()]).toEqual([2026, 11, 2]);
});
