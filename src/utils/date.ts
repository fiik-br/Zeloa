import { addDays, differenceInCalendarDays, format, startOfDay, startOfWeek } from 'date-fns';
import { ptBR } from 'date-fns/locale';

import { strings } from '@/i18n/pt-BR';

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

/** Segunda-feira da semana de `date` (início da semana no padrão pt-BR). */
export function startOfWeekMonday(date: Date): Date {
  return startOfWeek(date, { weekStartsOn: 1 });
}

/** Os sete dias da semana que começa em `weekStart`. */
export function weekDates(weekStart: Date): Date[] {
  return Array.from({ length: 7 }, (_, index) => addDays(weekStart, index));
}

/** Move a data em `days` dias. */
export function addDaysTo(date: Date, days: number): Date {
  return addDays(date, days);
}

/** Move a referência de semana em `delta` semanas. */
export function shiftWeek(weekStart: Date, delta: number): Date {
  return addDays(weekStart, delta * 7);
}

/** Mês e ano em pt-BR, com a inicial maiúscula (ex.: "Dezembro 2026"). */
export function formatMonthYear(date: Date): string {
  const value = format(date, 'MMMM yyyy', { locale: ptBR });
  return value.charAt(0).toUpperCase() + value.slice(1);
}

/** Dia da semana abreviado em pt-BR (ex.: "SEG"). */
export function weekdayShort(date: Date): string {
  return strings.rotinas.days[date.getDay()].toUpperCase();
}

/** Dia do mês (ex.: "3"). */
export function dayNumber(date: Date): string {
  return format(date, 'd');
}

/** Data por extenso curta em pt-BR (ex.: "3 de dezembro"). */
export function formatDayMonth(date: Date): string {
  const value = format(date, 'd MMMM', { locale: ptBR }).replace(' ', ' de ');
  return value.charAt(0).toUpperCase() + value.slice(1);
}
