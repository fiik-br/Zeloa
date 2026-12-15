import { drizzle } from 'drizzle-orm/expo-sqlite';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useEffect, useMemo, useState } from 'react';

import type { Database } from '@/db/database';
import * as schema from '@/db/schema';
import { getReminderPermission } from '@/services/notifications';
import { disableReminders, enableReminders, syncReminders } from '@/services/notifications/sync';
import { strings } from '@/i18n/pt-BR';

export interface UseRemindersResult {
  /** `null` enquanto desconhecido (carregando). */
  enabled: boolean | null;
  busy: boolean;
  error: string | null;
  refresh: () => Promise<void>;
  enable: () => Promise<void>;
  disable: () => Promise<void>;
}

/** Estado dos lembretes locais + ações de ativar/desativar/sincronizar. */
export function useReminders(): UseRemindersResult {
  const sqlite = useSQLiteContext();
  const db = useMemo<Database>(() => drizzle(sqlite, { schema }), [sqlite]);

  const [enabled, setEnabled] = useState<boolean | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    try {
      const granted = await getReminderPermission();
      setEnabled(granted);
      setError(null);
      if (granted) await syncReminders(db);
    } catch {
      setError(strings.produtos.loadError);
      setEnabled(false);
    }
  }, [db]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void refresh();
  }, [refresh]);

  const enable = useCallback(async () => {
    setBusy(true);
    setError(null);
    try {
      const granted = await enableReminders(db);
      setEnabled(granted);
      if (!granted) setError(strings.produtos.remindersDenied);
    } catch {
      setError(strings.produtos.loadError);
    } finally {
      setBusy(false);
    }
  }, [db]);

  const disable = useCallback(async () => {
    setBusy(true);
    setError(null);
    try {
      await disableReminders(db);
      setEnabled(false);
    } catch {
      setError(strings.produtos.loadError);
    } finally {
      setBusy(false);
    }
  }, [db]);

  return { enabled, busy, error, refresh, enable, disable };
}
