import * as Notifications from 'expo-notifications';
import { Platform } from 'react-native';

import { strings } from '@/i18n/pt-BR';

import { AndroidImportance } from 'expo-notifications';

import { diffSchedule, nextOccurrence, type ScheduleCandidate } from './logic';

export { diffSchedule, fingerprintOf, nextOccurrence } from './logic';
export type { ScheduleCandidate } from './logic';

export const REMINDERS_CHANNEL_ID = 'zeloa-reminders';

let handlerConfigured = false;

/** Mostra alertas/banner quando o app está em primeiro plano. */
export function configureNotificationHandler(): void {
  if (handlerConfigured) return;
  handlerConfigured = true;
  Notifications.setNotificationHandler({
    handleNotification: async () => ({
      shouldShowAlert: true,
      shouldShowBanner: true,
      shouldShowList: true,
      shouldPlaySound: false,
      shouldSetBadge: false,
    }),
  });
}

export async function ensureReminderChannel(): Promise<void> {
  if (Platform.OS !== 'android') return;
  await Notifications.setNotificationChannelAsync(REMINDERS_CHANNEL_ID, {
    name: strings.produtos.remindersTitle,
    importance: AndroidImportance.DEFAULT,
    sound: 'default',
    vibrationPattern: [0, 250, 250, 250],
  });
}

export async function getReminderPermission(): Promise<boolean> {
  const status = await Notifications.getPermissionsAsync();
  return status.granted === true;
}

/** Pede permissão (Android 13+); devolve se foi concedida. */
export async function requestReminderPermission(): Promise<boolean> {
  const current = await Notifications.getPermissionsAsync();
  if (current.granted) return true;
  const requested = await Notifications.requestPermissionsAsync();
  return requested.granted === true;
}

export async function scheduleCandidate(candidate: ScheduleCandidate): Promise<string> {
  const when = nextOccurrence(candidate.time, candidate.weekdays, new Date(), candidate.active);
  if (!when) throw new Error(`Invalid reminder time: ${candidate.time}`);

  return Notifications.scheduleNotificationAsync({
    content: {
      title: candidate.title,
      body: candidate.body,
      data: { sourceKey: candidate.sourceKey },
    },
    trigger: {
      type: Notifications.SchedulableTriggerInputTypes.DATE,
      date: when,
      channelId: Platform.OS === 'android' ? REMINDERS_CHANNEL_ID : undefined,
    },
  });
}

export async function cancelNotification(identifier: string): Promise<void> {
  await Notifications.cancelScheduledNotificationAsync(identifier);
}

export async function listScheduledIdentifiers(): Promise<string[]> {
  const all = await Notifications.getAllScheduledNotificationsAsync();
  return all.map((request) => request.identifier);
}

/**
 * Aplica o diff entre o desejado e o já agendado (mapa sourceKey → expo id +
 * fingerprint). Agenda novos/alterados e cancela os que saíram.
 */
export async function applySchedule(
  desired: readonly ScheduleCandidate[],
  current: ReadonlyMap<string, { identifier: string; fingerprint: string }>,
  onUpsert: (candidate: ScheduleCandidate, identifier: string) => Promise<void>,
  onRemove: (sourceKey: string) => Promise<void>,
): Promise<void> {
  const fingerprints = new Map<string, string>();
  for (const [key, value] of current) fingerprints.set(key, value.fingerprint);

  const { toCancel, toSchedule } = diffSchedule(desired, fingerprints);

  for (const key of toCancel) {
    const entry = current.get(key);
    if (entry) await cancelNotification(entry.identifier);
    await onRemove(key);
  }

  for (const candidate of toSchedule) {
    const existing = current.get(candidate.sourceKey);
    if (existing) await cancelNotification(existing.identifier);
    const identifier = await scheduleCandidate(candidate);
    await onUpsert(candidate, identifier);
  }
}
