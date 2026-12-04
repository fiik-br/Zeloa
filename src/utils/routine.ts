import type { Routine } from '@/db/repositories/routine-repository';
import {
  timeOfDayValues,
  type CompletionSourceType,
  type RoutinePeriod,
  type TimeOfDay,
} from '@/db/schema';

export function toTimeOfDay(value: string): TimeOfDay {
  return (timeOfDayValues as readonly string[]).includes(value) ? (value as TimeOfDay) : 'any';
}

export type TodayKind = 'routine_step' | 'task' | 'habit';

export interface TodayItem {
  kind: TodayKind;
  sourceType: CompletionSourceType;
  sourceId: string;
  title: string;
  instruction?: string;
  timeOfDay: TimeOfDay;
  routineId?: string;
  productId?: string | null;
  waitSeconds?: number;
  done: boolean;
}

export const TIME_ORDER: Record<TimeOfDay, number> = {
  morning: 0,
  afternoon: 1,
  night: 2,
  any: 3,
};

/** `period` da rotina → `timeOfDay` para ordenação. */
export function periodToTimeOfDay(period: RoutinePeriod): TimeOfDay {
  return period === 'morning' ? 'morning' : period === 'night' ? 'night' : 'any';
}

/** Indica se uma rotina está ativa e agendada para `date`. */
export function isRoutineDueOn(routine: Routine, date: Date): boolean {
  if (!routine.active) return false;
  return isRoutineScheduledOn(routine, date);
}

/** Indica se a rotina acontece no dia, ignorando se está pausada. */
export function isRoutineScheduledOn(routine: Routine, date: Date): boolean {
  const dayOfWeek = date.getDay();
  const hasDays = routine.daysOfWeek.length > 0;
  const dayMatch = !hasDays || routine.daysOfWeek.includes(dayOfWeek);
  if (routine.period === 'weekly') return hasDays && dayMatch;
  return dayMatch;
}

/** Ordena itens de hoje por período e título (pt-BR). */
export function sortToday(a: TodayItem, b: TodayItem): number {
  const byTime = TIME_ORDER[a.timeOfDay] - TIME_ORDER[b.timeOfDay];
  return byTime !== 0 ? byTime : a.title.localeCompare(b.title, 'pt-BR');
}
