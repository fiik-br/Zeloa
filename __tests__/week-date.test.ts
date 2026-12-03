import {
  dayNumber,
  formatDayMonth,
  formatMonthYear,
  parseLocalDateKey,
  shiftWeek,
  startOfWeekMonday,
  toLocalDateKey,
  todayLocalDateKey,
  weekDates,
  weekdayShort,
} from '@/utils/date';

it('formats local date keys', () => {
  expect(toLocalDateKey(new Date(2026, 11, 3))).toBe('2026-12-03');
  expect(toLocalDateKey(parseLocalDateKey('2026-12-03'))).toBe('2026-12-03');
});

it('returns today using the local calendar', () => {
  expect(todayLocalDateKey()).toBe(toLocalDateKey(new Date()));
});

it('starts the week on monday', () => {
  expect(toLocalDateKey(startOfWeekMonday(new Date(2026, 11, 3)))).toBe('2026-11-30');
  expect(toLocalDateKey(startOfWeekMonday(new Date(2026, 11, 6)))).toBe('2026-11-30');
});

it('lists the seven days of a week', () => {
  const days = weekDates(new Date(2026, 10, 30));
  expect(days).toHaveLength(7);
  expect(toLocalDateKey(days[0])).toBe('2026-11-30');
  expect(toLocalDateKey(days[6])).toBe('2026-12-06');
});

it('shifts a week forwards and backwards', () => {
  expect(toLocalDateKey(shiftWeek(new Date(2026, 10, 30), 1))).toBe('2026-12-07');
  expect(toLocalDateKey(shiftWeek(new Date(2026, 10, 30), -1))).toBe('2026-11-23');
});

it('formats month, weekday and day labels in pt-BR', () => {
  expect(formatMonthYear(new Date(2026, 11, 3))).toBe('Dezembro 2026');
  expect(weekdayShort(new Date(2026, 11, 3))).toBe('QUI');
  expect(dayNumber(new Date(2026, 11, 3))).toBe('3');
  expect(formatDayMonth(new Date(2026, 11, 3))).toBe('3 de dezembro');
});
