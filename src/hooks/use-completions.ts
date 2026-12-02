import { drizzle } from 'drizzle-orm/expo-sqlite';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useEffect, useMemo, useState } from 'react';

import type { Database } from '@/db/database';
import {
  createCompletionRepository,
  type Completion,
} from '@/db/repositories/completion-repository';
import type { CompletionSourceType } from '@/db/schema';
import * as schema from '@/db/schema';

export interface ToggleCompletionInput {
  sourceType: CompletionSourceType;
  sourceId: string;
  productId?: string | null;
}

export function useCompletions(date: string) {
  const sqlite = useSQLiteContext();
  const db = useMemo<Database>(() => drizzle(sqlite, { schema }), [sqlite]);
  const repo = useMemo(() => createCompletionRepository(db), [db]);
  const [completions, setCompletions] = useState<Completion[]>([]);

  const reload = useCallback(async () => {
    setCompletions(await repo.listByDate(date));
  }, [repo, date]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void reload();
  }, [reload]);

  const has = useCallback(
    (sourceType: CompletionSourceType, sourceId: string) =>
      completions.some(
        (c) => c.date === date && c.sourceType === sourceType && c.sourceId === sourceId,
      ),
    [completions, date],
  );

  const toggle = useCallback(
    async (input: ToggleCompletionInput) => {
      const currently = completions.some(
        (c) =>
          c.date === date && c.sourceType === input.sourceType && c.sourceId === input.sourceId,
      );
      if (currently) {
        await repo.remove(date, input.sourceType, input.sourceId);
      } else {
        await repo.add({
          date,
          sourceType: input.sourceType,
          sourceId: input.sourceId,
          productId: input.productId ?? null,
        });
      }
      await reload();
    },
    [repo, completions, date, reload],
  );

  return { completions, has, reload, toggle };
}
