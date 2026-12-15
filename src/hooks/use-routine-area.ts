import { drizzle } from 'drizzle-orm/expo-sqlite';
import { useSQLiteContext } from 'expo-sqlite';
import { useCallback, useEffect, useMemo, useState } from 'react';

import type { Database } from '@/db/database';
import * as schema from '@/db/schema';
import {
  createCompletionRepository,
  type Completion,
} from '@/db/repositories/completion-repository';
import {
  createRoutineRepository,
  type Routine,
  type RoutineStep,
} from '@/db/repositories/routine-repository';
import { strings } from '@/i18n/pt-BR';
import {
  addDaysTo,
  parseLocalDateKey,
  shiftWeek,
  startOfWeekMonday,
  toLocalDateKey,
  todayLocalDateKey,
} from '@/utils/date';
import { isRoutineScheduledOn } from '@/utils/routine';

export interface RoutineAreaState {
  routine: Routine | null;
  steps: RoutineStep[];
  loading: boolean;
  error: string | null;
  selectedKey: string;
  todayKey: string;
  weekStart: Date;
  /** Dias da semana com pelo menos uma conclusão desta rotina. */
  doneKeys: Set<string>;
  /** Conclusões do dia selecionado. */
  doneStepIds: Set<string>;
  progress: { done: number; total: number };
  /** `true` quando o dia selecionado ainda não chegou. */
  isFuture: boolean;
  /** `true` quando a rotina não acontece no dia selecionado. */
  isScheduled: boolean;
  paused: boolean;
  selectDay: (dateKey: string) => void;
  shiftWeekBy: (delta: -1 | 1) => void;
  toggleStep: (stepId: string) => Promise<void>;
  reload: () => Promise<void>;
}

export function useRoutineArea(routineId: string | undefined): RoutineAreaState {
  const sqlite = useSQLiteContext();
  const db = useMemo<Database>(() => drizzle(sqlite, { schema }), [sqlite]);
  const routineRepo = useMemo(() => createRoutineRepository(db), [db]);
  const completionRepo = useMemo(() => createCompletionRepository(db), [db]);

  const [routine, setRoutine] = useState<Routine | null>(null);
  const [steps, setSteps] = useState<RoutineStep[]>([]);
  const [completions, setCompletions] = useState<Completion[]>([]);
  const [selectedKey, setSelectedKey] = useState(todayLocalDateKey());
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const todayKey = todayLocalDateKey();
  const weekStart = useMemo(() => startOfWeekMonday(parseLocalDateKey(selectedKey)), [selectedKey]);
  const weekEnd = useMemo(() => addDaysTo(weekStart, 6), [weekStart]);

  const load = useCallback(async () => {
    if (!routineId) {
      setRoutine(null);
      setSteps([]);
      setCompletions([]);
      setError(null);
      setLoading(false);
      return;
    }
    setError(null);
    try {
      const [found, routineSteps, weekCompletions] = await Promise.all([
        routineRepo.get(routineId),
        routineRepo.listSteps(routineId),
        completionRepo.listBetween(toLocalDateKey(weekStart), toLocalDateKey(weekEnd)),
      ]);
      setRoutine(found);
      setSteps(routineSteps);
      setCompletions(weekCompletions.filter((c) => c.sourceType === 'routine_step'));
    } catch {
      setError(strings.rotinas.loadError);
    } finally {
      setLoading(false);
    }
  }, [routineId, routineRepo, completionRepo, weekStart, weekEnd]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, [load]);

  const stepIds = useMemo(() => new Set(steps.map((step) => step.id)), [steps]);

  const doneKeys = useMemo(() => {
    const keys = new Set<string>();
    completions.forEach((completion) => {
      if (stepIds.has(completion.sourceId)) keys.add(completion.date);
    });
    return keys;
  }, [completions, stepIds]);

  const doneStepIds = useMemo(() => {
    const ids = new Set<string>();
    completions.forEach((completion) => {
      if (completion.date === selectedKey && stepIds.has(completion.sourceId)) {
        ids.add(completion.sourceId);
      }
    });
    return ids;
  }, [completions, selectedKey, stepIds]);

  const selectedDate = useMemo(() => parseLocalDateKey(selectedKey), [selectedKey]);
  const isFuture = selectedKey > todayKey;
  const isScheduled = routine ? isRoutineScheduledOn(routine, selectedDate) : false;
  const paused = routine ? !routine.active : false;

  const selectDay = useCallback((dateKey: string) => {
    setSelectedKey(dateKey);
  }, []);

  const shiftWeekBy = useCallback(
    (delta: -1 | 1) => {
      const current = parseLocalDateKey(selectedKey);
      const offset = (current.getDay() + 6) % 7;
      const next = shiftWeek(startOfWeekMonday(current), delta);
      setSelectedKey(
        toLocalDateKey(new Date(next.getFullYear(), next.getMonth(), next.getDate() + offset)),
      );
    },
    [selectedKey],
  );

  const toggleStep = useCallback(
    async (stepId: string) => {
      if (!routineId || isFuture || paused || !isScheduled) return;
      const existing = completions.some(
        (completion) => completion.date === selectedKey && completion.sourceId === stepId,
      );
      if (existing) {
        await completionRepo.remove(selectedKey, 'routine_step', stepId);
      } else {
        const step = steps.find((candidate) => candidate.id === stepId);
        await completionRepo.add({
          date: selectedKey,
          sourceType: 'routine_step',
          sourceId: stepId,
          productId: step?.productId ?? null,
        });
      }
      await load();
    },
    [
      routineId,
      isFuture,
      paused,
      isScheduled,
      completions,
      steps,
      selectedKey,
      completionRepo,
      load,
    ],
  );

  return {
    routine,
    steps,
    loading,
    error,
    selectedKey,
    todayKey,
    weekStart,
    doneKeys,
    doneStepIds,
    progress: { done: doneStepIds.size, total: steps.length },
    isFuture,
    isScheduled,
    paused,
    selectDay,
    shiftWeekBy,
    toggleStep,
    reload: load,
  };
}
