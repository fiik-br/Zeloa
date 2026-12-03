import { renderHook, waitFor } from '@testing-library/react-native';

import type { Completion } from '@/db/repositories/completion-repository';
import { useRoutineProgress } from '@/hooks/use-routine-progress';
import { strings } from '@/i18n/pt-BR';

const mockListStepOwners = jest.fn();
const mockListByDate = jest.fn();

jest.mock('drizzle-orm/expo-sqlite', () => ({ drizzle: () => ({}) }));
jest.mock('@/db/repositories/routine-repository', () => ({
  createRoutineRepository: () => ({ listStepOwners: mockListStepOwners }),
}));
jest.mock('@/db/repositories/completion-repository', () => ({
  createCompletionRepository: () => ({ listByDate: mockListByDate }),
}));

function completion(sourceId: string, sourceType = 'routine_step'): Completion {
  return {
    id: `c-${sourceId}`,
    date: '2026-12-03',
    sourceType: sourceType as Completion['sourceType'],
    sourceId,
    productId: null,
    completedAt: new Date().toISOString(),
  };
}

beforeEach(() => {
  mockListStepOwners.mockReset().mockResolvedValue([
    { id: 's1', routineId: 'r1' },
    { id: 's2', routineId: 'r1' },
    { id: 's3', routineId: 'r2' },
  ]);
  mockListByDate.mockReset().mockResolvedValue([]);
});

it('counts completed steps per routine', async () => {
  mockListByDate.mockResolvedValue([completion('s1'), completion('s2'), completion('s3')]);

  const { result } = await renderHook(() => useRoutineProgress('2026-12-03'));

  await waitFor(() => expect(result.current.loading).toBe(false));
  expect(result.current.progress).toEqual({
    r1: { done: 2, total: 2 },
    r2: { done: 1, total: 1 },
  });
  expect(result.current.error).toBeNull();
});

it('ignores completions from other sources or unknown steps', async () => {
  mockListByDate.mockResolvedValue([
    completion('s1'),
    completion('t1', 'task'),
    completion('unknown-step'),
  ]);

  const { result } = await renderHook(() => useRoutineProgress('2026-12-03'));

  await waitFor(() => expect(result.current.loading).toBe(false));
  expect(result.current.progress).toEqual({
    r1: { done: 1, total: 2 },
    r2: { done: 0, total: 1 },
  });
});

it('never reports more completed steps than total', async () => {
  mockListStepOwners.mockResolvedValue([{ id: 's1', routineId: 'r1' }]);
  mockListByDate.mockResolvedValue([completion('s1'), completion('s1')]);

  const { result } = await renderHook(() => useRoutineProgress('2026-12-03'));

  await waitFor(() => expect(result.current.loading).toBe(false));
  expect(result.current.progress).toEqual({ r1: { done: 1, total: 1 } });
});

it('exposes an error when loading fails', async () => {
  mockListStepOwners.mockRejectedValue(new Error('boom'));

  const { result } = await renderHook(() => useRoutineProgress('2026-12-03'));

  await waitFor(() => expect(result.current.error).toBe(strings.rotinas.loadError));
  expect(result.current.loading).toBe(false);
});
