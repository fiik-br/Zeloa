import { drizzle } from 'drizzle-orm/expo-sqlite';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useEffect, useMemo, useState } from 'react';

import type { Database } from '@/db/database';
import { createProfileRepository, type UserProfile } from '@/db/repositories/profile-repository';
import type { ProfileInput, ProfileUpdate } from '@/db/validation';
import { strings } from '@/i18n/pt-BR';
import * as schema from '@/db/schema';

export function useProfile() {
  const sqlite = useSQLiteContext();
  const db = useMemo<Database>(() => drizzle(sqlite, { schema }), [sqlite]);
  const repository = useMemo(() => createProfileRepository(db), [db]);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const refresh = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      setProfile(await repository.get());
    } catch {
      setError(strings.profile.loadError);
    } finally {
      setLoading(false);
    }
  }, [repository]);

  useEffect(() => {
    let active = true;

    void repository
      .get()
      .then((result) => {
        if (active) setProfile(result);
      })
      .catch(() => {
        if (active) setError(strings.profile.loadError);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [repository]);

  const save = useCallback(
    async (input: ProfileInput) => {
      const saved = await repository.upsert(input);
      setProfile(saved);
      setError(null);
      return saved;
    },
    [repository],
  );

  const update = useCallback(
    async (patch: ProfileUpdate) => {
      const saved = await repository.update(patch);
      setProfile(saved);
      setError(null);
      return saved;
    },
    [repository],
  );

  return { profile, loading, error, refresh, save, update };
}
