import { act, renderHook, waitFor } from '@testing-library/react-native';

import type { Completion } from '@/db/repositories/completion-repository';
import type { Routine, RoutineStep } from '@/db/repositories/routine-repository';
import { useRoutineArea } from '@/hooks/use-routine-area';
import { strings } from '@/i18n/pt-BR';
import { addDaysTo, parseLocalDateKey, toLocalDateKey, todayLocalDateKey } from '@/utils/date';

const mockGet = jest.fn();
const mockListSteps = jest.fn();
const mockListBetween = jest.fn();
const mockAdd = jest.fn();
const mockRemove = jest.fn();

jest.mock('drizzle-orm/expo-sqlite', () => ({ drizzle: () => ({}) }));
jest.mock('@/db/repositories/routine-repository', () => ({
  createRoutineRepository: () => ({ get: mockGet, listSteps: mockListSteps }),
}));
jest.mock('@/db/repositories/completion-repository', () => ({
  createCompletionRepository: () => ({
    listBetween: mockListBetween,
    add: mockAdd,
    remove: mockRemove,
  }),
}));

const routine: Routine = {
  id: 'r1',
  name: 'Pele da manhã',
  kind: 'skin',
  period: 'morning',
  daysOfWeek: [],
  reminderTime: null,
  accent: 'lavanda',
  icon: 'sparkles',
  active: true,
};

const step: RoutineStep = {
  id: 's1',
  routineId: 'r1',
  position: 0,
  title: 'Lavar o rosto',
  instruction: '',
  productId: null,
  waitSeconds: 0,
};

function completion(date: string, sourceId: string, sourceType = 'routine_step'): Completion {
  return {
    id: `c-${date}-${sourceId}`,
    date,
    sourceType: sourceType as Completion['sourceType'],
    sourceId,
    productId: null,
    completedAt: new Date().toISOString(),
  };
}

const today = todayLocalDateKey();
const tomorrow = toLocalDateKey(addDaysTo(parseLocalDateKey(today), 1));
const yesterday = toLocalDateKey(addDaysTo(parseLocalDateKey(today), -1));

beforeEach(() => {
  mockGet.mockReset().mockResolvedValue(routine);
  mockListSteps.mockReset().mockResolvedValue([step]);
  mockListBetween.mockReset().mockResolvedValue([]);
  mockAdd.mockReset().mockResolvedValue(undefined);
  mockRemove.mockReset().mockResolvedValue(undefined);
});

it('loads the routine, its steps and the week completions', async () => {
  mockListBetween.mockResolvedValue([
    completion(today, step.id),
    completion(yesterday, 'other-step'),
    completion(today, 'task-1', 'task'),
  ]);

  const { result } = await renderHook(() => useRoutineArea('r1'));

  await waitFor(() => expect(result.current.loading).toBe(false));
  expect(result.current.routine).toEqual(routine);
  expect(result.current.steps).toEqual([step]);
  expect(result.current.error).toBeNull();
  expect(result.current.doneStepIds.has(step.id)).toBe(true);
  expect(result.current.doneKeys.has(yesterday)).toBe(false);
  expect(result.current.doneKeys.has(today)).toBe(true);
  expect(result.current.progress).toEqual({ done: 1, total: 1 });
  expect(result.current.isScheduled).toBe(true);
  expect(result.current.isFuture).toBe(false);
  expect(result.current.paused).toBe(false);
});

it('does nothing without a routine id', async () => {
  const { result } = await renderHook(() => useRoutineArea(undefined));

  await waitFor(() => expect(result.current.loading).toBe(false));
  expect(mockGet).not.toHaveBeenCalled();
  expect(result.current.routine).toBeNull();
  expect(result.current.isScheduled).toBe(false);
  expect(result.current.paused).toBe(false);
});

it('exposes an error when loading fails', async () => {
  mockGet.mockRejectedValue(new Error('boom'));

  const { result } = await renderHook(() => useRoutineArea('r1'));

  await waitFor(() => expect(result.current.error).toBe(strings.rotinas.loadError));
  expect(result.current.loading).toBe(false);
});

it('marks a paused routine', async () => {
  mockGet.mockResolvedValue({ ...routine, active: false });

  const { result } = await renderHook(() => useRoutineArea('r1'));

  await waitFor(() => expect(result.current.paused).toBe(true));
});

it('selects another day and shifts weeks keeping the weekday', async () => {
  const { result } = await renderHook(() => useRoutineArea('r1'));
  await waitFor(() => expect(result.current.loading).toBe(false));

  await act(async () => {
    result.current.selectDay(yesterday);
  });
  expect(result.current.selectedKey).toBe(yesterday);

  const weekday = parseLocalDateKey(yesterday).getDay();
  await act(async () => {
    result.current.shiftWeekBy(1);
  });
  expect(parseLocalDateKey(result.current.selectedKey).getDay()).toBe(weekday);
  expect(result.current.selectedKey > today).toBe(true);
  expect(result.current.isFuture).toBe(true);
});

it('adds a completion when the step is not done yet', async () => {
  const { result } = await renderHook(() => useRoutineArea('r1'));
  await waitFor(() => expect(result.current.loading).toBe(false));

  await act(async () => {
    await result.current.toggleStep(step.id);
  });

  expect(mockAdd).toHaveBeenCalledWith({
    date: today,
    sourceType: 'routine_step',
    sourceId: step.id,
    productId: null,
  });
  expect(mockRemove).not.toHaveBeenCalled();
});

it('removes a completion when the step is already done', async () => {
  mockListBetween.mockResolvedValue([completion(today, step.id)]);

  const { result } = await renderHook(() => useRoutineArea('r1'));
  await waitFor(() => expect(result.current.doneStepIds.has(step.id)).toBe(true));

  await act(async () => {
    await result.current.toggleStep(step.id);
  });

  expect(mockRemove).toHaveBeenCalledWith(today, 'routine_step', step.id);
  expect(mockAdd).not.toHaveBeenCalled();
});

it('does not toggle steps on future days', async () => {
  const { result } = await renderHook(() => useRoutineArea('r1'));
  await waitFor(() => expect(result.current.loading).toBe(false));

  await act(async () => {
    result.current.selectDay(tomorrow);
  });
  await act(async () => {
    await result.current.toggleStep(step.id);
  });

  expect(mockAdd).not.toHaveBeenCalled();
  expect(mockRemove).not.toHaveBeenCalled();
});

it('does not toggle steps of a paused routine', async () => {
  mockGet.mockResolvedValue({ ...routine, active: false });

  const { result } = await renderHook(() => useRoutineArea('r1'));
  await waitFor(() => expect(result.current.paused).toBe(true));

  await act(async () => {
    await result.current.toggleStep(step.id);
  });

  expect(mockAdd).not.toHaveBeenCalled();
});

it('does not toggle steps on days the routine does not run', async () => {
  mockGet.mockResolvedValue({ ...routine, period: 'weekly', daysOfWeek: [1] });

  const { result } = await renderHook(() => useRoutineArea('r1'));
  await waitFor(() => expect(result.current.loading).toBe(false));

  await act(async () => {
    await result.current.toggleStep(step.id);
  });

  expect(result.current.isScheduled).toBe(false);
  expect(mockAdd).not.toHaveBeenCalled();
});

it('reloads on demand', async () => {
  const { result } = await renderHook(() => useRoutineArea('r1'));
  await waitFor(() => expect(result.current.loading).toBe(false));
  mockGet.mockClear();

  await act(async () => {
    await result.current.reload();
  });

  expect(mockGet).toHaveBeenCalledWith('r1');
});
