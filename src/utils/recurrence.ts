import type { Task } from '@/db/repositories/task-repository';
import { daysBetween, toLocalDateKey } from '@/utils/date';

function toPositiveInt(value: unknown, fallback: number): number {
  const n = typeof value === 'number' ? value : Number(value);
  return Number.isFinite(n) && n >= 1 ? Math.floor(n) : fallback;
}

/** Indica se uma tarefa/hábito está agendada para `date`. */
export function isDueOn(date: Date, task: Task): boolean {
  if (!task.active) return false;
  const anchor = new Date(task.createdAt);

  switch (task.recurrenceType) {
    case 'daily':
      return true;
    case 'weekdays': {
      const day = date.getDay();
      return day >= 1 && day <= 5;
    }
    case 'once':
      return toLocalDateKey(anchor) === toLocalDateKey(date);
    case 'every_n_days': {
      const every = toPositiveInt(task.recurrenceConfig.everyNDays, 1);
      const diff = daysBetween(anchor, date);
      return diff >= 0 && diff % every === 0;
    }
    case 'monthly': {
      const domRaw = task.recurrenceConfig.dayOfMonth;
      const dayOfMonth = typeof domRaw === 'number' ? domRaw : anchor.getDate();
      return date.getDate() === dayOfMonth;
    }
    default:
      return false;
  }
}
