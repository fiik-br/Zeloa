import { daysBetween, parseLocalDateKey, toLocalDateKey } from '@/utils/date';

export interface DayInput {
  dateKey: string;
  /** Itens agendados no dia (etapas de rotinas + tarefas/hábitos). */
  scheduled: number;
  /** Conclusões registradas no dia (qualquer origem). */
  done: number;
}

export interface ProgressDay extends DayInput {
  /** `done / scheduled` limitado a 1; `null` quando não há nada agendado. */
  rate: number | null;
  /** `true` quando houve ao menos uma conclusão no dia. */
  active: boolean;
  /** `true` quando havia itens agendados e todos foram concluídos. */
  complete: boolean;
}

export function buildDayStats(inputs: DayInput[]): ProgressDay[] {
  return inputs.map(({ dateKey, scheduled, done }) => {
    const safeScheduled = Math.max(0, Math.floor(scheduled));
    const safeDone = Math.max(0, Math.floor(done));
    const rate = safeScheduled > 0 ? Math.min(safeDone / safeScheduled, 1) : null;
    return {
      dateKey,
      scheduled: safeScheduled,
      done: safeDone,
      rate,
      active: safeDone >= 1,
      complete: safeScheduled > 0 && safeDone >= safeScheduled,
    };
  });
}

export function summarizeEmpty(): ProgressSummary {
  return { avgRate: null, activeDays: 0, completeDays: 0, totalDone: 0, totalScheduled: 0 };
}

export interface ProgressSummary {
  /** Média das taxas diárias (dias sem itens agendados não contam). */
  avgRate: number | null;
  /** Dias com ao menos uma conclusão. */
  activeDays: number;
  /** Dias com tudo concluído. */
  completeDays: number;
  totalDone: number;
  totalScheduled: number;
}

export function summarize(days: ProgressDay[]): ProgressSummary {
  const rated = days.filter((day) => day.rate !== null);
  const avgRate =
    rated.length === 0 ? null : rated.reduce((acc, day) => acc + (day.rate ?? 0), 0) / rated.length;

  return {
    avgRate,
    activeDays: days.filter((day) => day.active).length,
    completeDays: days.filter((day) => day.complete).length,
    totalDone: days.reduce((acc, day) => acc + day.done, 0),
    totalScheduled: days.reduce((acc, day) => acc + day.scheduled, 0),
  };
}

export interface Streak {
  current: number;
  best: number;
}

/** Sequência de dias consecutivos com ao menos uma conclusão. */
export function computeStreaks(doneDateKeys: Iterable<string>, todayKey: string): Streak {
  const done = new Set(doneDateKeys);

  let current = 0;
  let cursor = parseLocalDateKey(todayKey);
  if (!done.has(toLocalDateKey(cursor))) {
    // Hoje ainda não tem conclusão — a sequência viva começa ontem.
    cursor = new Date(cursor.getFullYear(), cursor.getMonth(), cursor.getDate() - 1);
  }
  while (done.has(toLocalDateKey(cursor))) {
    current += 1;
    cursor = new Date(cursor.getFullYear(), cursor.getMonth(), cursor.getDate() - 1);
  }

  let best = 0;
  let run = 0;
  let previous: string | null = null;
  for (const key of [...done].sort()) {
    if (
      previous !== null &&
      daysBetween(parseLocalDateKey(previous), parseLocalDateKey(key)) === 1
    ) {
      run += 1;
    } else {
      run = 1;
    }
    if (run > best) best = run;
    previous = key;
  }

  return { current, best };
}

export interface HeatmapCell {
  dateKey: string;
  rate: number | null;
  level: 0 | 1 | 2 | 3 | 4;
}

export function rateLevel(rate: number | null): 0 | 1 | 2 | 3 | 4 {
  if (rate === null || rate <= 0) return 0;
  if (rate < 0.34) return 1;
  if (rate < 0.67) return 2;
  if (rate < 1) return 3;
  return 4;
}

/**
 * Colunas = semanas (seg → dom), linhas = dia da semana.
 * Células fora de `days` viram `null` para alinhar o calendário.
 */
export function buildHeatmapColumns(days: ProgressDay[]): (HeatmapCell | null)[][] {
  if (days.length === 0) return [];

  const byKey = new Map(days.map((day) => [day.dateKey, day]));
  const first = parseLocalDateKey(days[0].dateKey);
  const last = parseLocalDateKey(days[days.length - 1].dateKey);

  // Segunda-feira da semana que contém o primeiro dia.
  const mondayOffset = (first.getDay() + 6) % 7;
  const gridStart = new Date(first.getFullYear(), first.getMonth(), first.getDate() - mondayOffset);

  const columns: (HeatmapCell | null)[][] = [];
  let cursor = gridStart;
  while (cursor <= last) {
    const column: (HeatmapCell | null)[] = [];
    for (let row = 0; row < 7; row += 1) {
      const day = new Date(cursor.getFullYear(), cursor.getMonth(), cursor.getDate() + row);
      const key = toLocalDateKey(day);
      const entry = byKey.get(key);
      if (entry) {
        column.push({ dateKey: key, rate: entry.rate, level: rateLevel(entry.rate) });
      } else {
        column.push(null);
      }
    }
    columns.push(column);
    cursor = new Date(cursor.getFullYear(), cursor.getMonth(), cursor.getDate() + 7);
  }
  return columns;
}
