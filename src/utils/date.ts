import { differenceInCalendarDays, format, startOfDay } from 'date-fns';

/** Formata uma data no fuso local como `YYYY-MM-DD`. */
export function toLocalDateKey(d: Date): string {
  return format(d, 'yyyy-MM-dd');
}

/** Chave local `YYYY-MM-DD` de hoje. */
export function todayLocalDateKey(): string {
  return toLocalDateKey(new Date());
}

/** Diferença em dias de calendário entre `a` e `b` (`b - a`). */
export function daysBetween(a: Date, b: Date): number {
  return differenceInCalendarDays(startOfDay(b), startOfDay(a));
}

/** Converte `YYYY-MM-DD` para `Date` local à meia-noite. */
export function parseLocalDateKey(key: string): Date {
  const [y, m, d] = key.split('-').map(Number);
  return new Date(y, (m ?? 1) - 1, d ?? 1);
}
