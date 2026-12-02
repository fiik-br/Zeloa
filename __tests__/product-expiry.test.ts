import { calculateProductExpiry, isLocalDate } from '@/utils/product';

it.each([
  ['2024-01-15', 3, '2024-04-15'],
  ['2024-01-31', 1, '2024-02-29'],
  ['2024-02-29', 12, '2025-02-28'],
  ['2024-01-15', 0, '2024-01-15'],
  ['2023-12-31', 1, '2024-01-31'],
])('calculates product expiry from %s plus %i months', (openedAt, paoMonths, expected) => {
  expect(calculateProductExpiry(openedAt, paoMonths)).toBe(expected);
});

it('keeps expiry unknown when opening date or PAO is missing', () => {
  expect(calculateProductExpiry(null, 3)).toBeNull();
  expect(calculateProductExpiry('2024-01-15', null)).toBeNull();
  expect(calculateProductExpiry(undefined, undefined)).toBeNull();
});

it('rejects invalid local dates and invalid PAO values', () => {
  expect(isLocalDate('2024-02-30')).toBe(false);
  expect(isLocalDate('2024-2-03')).toBe(false);
  expect(calculateProductExpiry('not-a-date', 3)).toBeNull();
  expect(() => calculateProductExpiry('2024-01-15', -1)).toThrow(RangeError);
  expect(() => calculateProductExpiry('2024-01-15', 1.5)).toThrow(RangeError);
});

it('accepts only real YYYY-MM-DD dates', () => {
  expect(isLocalDate('2024-02-29')).toBe(true);
  expect(isLocalDate('2023-02-29')).toBe(false);
  expect(isLocalDate('2024-01-01')).toBe(true);
});
