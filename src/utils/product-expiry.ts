import { daysBetween, parseLocalDateKey } from '@/utils/date';

export type ExpiryStatus = 'expired' | 'soon' | 'ok' | 'unknown';

/** Dias até vencer (negativo = vencido há N dias). `null` sem validade. */
export function daysUntilExpiry(
  expiresAt: string | null | undefined,
  todayKey: string,
): number | null {
  if (!expiresAt) return null;
  return daysBetween(parseLocalDateKey(todayKey), parseLocalDateKey(expiresAt));
}

/**
 * `soon` = vence em até 30 dias. `unknown` = sem data de validade
 * (nem direta nem calculada via PAO).
 */
export function expiryStatus(
  expiresAt: string | null | undefined,
  todayKey: string,
  soonDays = 30,
): ExpiryStatus {
  const days = daysUntilExpiry(expiresAt, todayKey);
  if (days === null) return 'unknown';
  if (days < 0) return 'expired';
  if (days <= soonDays) return 'soon';
  return 'ok';
}
