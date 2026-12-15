export interface ScheduleCandidate {
  /** Id estável da fonte, ex.: `routine:<id>`, `task:<id>`, `habit:<id>`. */
  sourceKey: string;
  /** Título da notificação. */
  title: string;
  /** Corpo da notificação. */
  body: string;
  /** Horário diário `HH:mm`. */
  time: string;
  /** Dias da semana (0=Dom..6=Sáb) em que dispara; vazio = todos os dias. */
  weekdays: readonly number[];
  /** Rotina pausada não dispara. */
  active: boolean;
}

function parseTime(time: string): { hour: number; minute: number } | null {
  const match = /^([01]\d|2[0-3]):([0-5]\d)$/.exec(time);
  if (!match) return null;
  return { hour: Number(match[1]), minute: Number(match[2]) };
}

/**
 * Próxima data/hora (no fuso local) em que um lembrete com horário `HH:mm`
 * deve disparar a partir de `from`. Retorna `null` quando o horário é
 * inválido ou a fonte está inativa/pausada.
 */
export function nextOccurrence(
  time: string,
  weekdays: readonly number[],
  from: Date,
  active = true,
): Date | null {
  if (!active) return null;
  const parsed = parseTime(time);
  if (!parsed) return null;

  const allowed = weekdays.length > 0 ? new Set(weekdays) : null;

  const candidate = new Date(from);
  candidate.setHours(parsed.hour, parsed.minute, 0, 0);

  if (candidate.getTime() <= from.getTime()) {
    candidate.setDate(candidate.getDate() + 1);
  }

  // Procura o próximo dia permitido (no máximo 7 dias à frente).
  for (let offset = 0; offset < 8; offset += 1) {
    const day = allowed ? candidate.getDay() : -1;
    if (!allowed || allowed.has(day)) return candidate;
    candidate.setDate(candidate.getDate() + 1);
  }
  return null;
}

/** Compara duas listas de candidatos como conjuntos por `sourceKey`. */
export function sameSchedule(
  a: readonly ScheduleCandidate[],
  b: readonly ScheduleCandidate[],
): boolean {
  if (a.length !== b.length) return false;
  const byKey = new Map(a.map((item) => [item.sourceKey, item]));
  return b.every((item) => {
    const other = byKey.get(item.sourceKey);
    return (
      other !== undefined &&
      other.title === item.title &&
      other.body === item.body &&
      other.time === item.time &&
      other.active === item.active &&
      other.weekdays.length === item.weekdays.length &&
      other.weekdays.every((day, index) => day === item.weekdays[index])
    );
  });
}

/**
 * Diferença entre o agendado (mapa) e o desejado: chaves a cancelar e a
 * (re)agendar. Comparação por identidade do conteúdo serializado.
 */
export function diffSchedule(
  desired: readonly ScheduleCandidate[],
  scheduledKeys: ReadonlyMap<string, string>,
): { toCancel: string[]; toSchedule: ScheduleCandidate[] } {
  const desiredKeys = new Set<string>();
  const toSchedule: ScheduleCandidate[] = [];

  for (const candidate of desired) {
    desiredKeys.add(candidate.sourceKey);
    const fingerprint = fingerprintOf(candidate);
    if (scheduledKeys.get(candidate.sourceKey) !== fingerprint) {
      toSchedule.push(candidate);
    }
  }

  const toCancel = Array.from(scheduledKeys.keys()).filter((key) => !desiredKeys.has(key));

  return { toCancel, toSchedule };
}

export function fingerprintOf(candidate: ScheduleCandidate): string {
  return JSON.stringify([
    candidate.title,
    candidate.body,
    candidate.time,
    [...candidate.weekdays].sort((x, y) => x - y),
    candidate.active,
  ]);
}
