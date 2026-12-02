import { addMonths, format } from 'date-fns';

export function isLocalDate(value: string): boolean {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value);
  if (!match) return false;

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  if (month < 1 || month > 12 || day < 1 || day > 31) return false;

  const date = new Date(year, month - 1, day, 12);
  return date.getFullYear() === year && date.getMonth() === month - 1 && date.getDate() === day;
}

export function calculateProductExpiry(
  openedAt: string | null | undefined,
  paoMonths: number | null | undefined,
): string | null {
  if (openedAt == null || openedAt === '' || paoMonths == null) return null;
  if (!isLocalDate(openedAt)) return null;
  if (!Number.isInteger(paoMonths) || paoMonths < 0) {
    throw new RangeError('PAO must be a non-negative whole number of months');
  }

  const [year, month, day] = openedAt.split('-').map(Number);
  const openedDate = new Date(year, month - 1, day, 12);
  return format(addMonths(openedDate, paoMonths), 'yyyy-MM-dd');
}
