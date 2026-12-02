import { act, renderHook, waitFor } from '@testing-library/react-native';

import type { Completion } from '@/db/repositories/completion-repository';
import { useCompletions } from '@/hooks/use-completions';

const mockListByDate = jest.fn();
const mockAdd = jest.fn();
const mockRemove = jest.fn();

jest.mock('drizzle-orm/expo-sqlite', () => ({ drizzle: () => ({}) }));
jest.mock('@/db/repositories/completion-repository', () => ({
  createCompletionRepository: () => ({
    listByDate: mockListByDate,
    add: mockAdd,
    remove: mockRemove,
  }),
}));

const DATE = '2026-12-02';
const completion: Completion = {
  id: 'c1',
  date: DATE,
  sourceType: 'task',
  sourceId: 't1',
  productId: null,
  completedAt: new Date().toISOString(),
};

beforeEach(() => {
  mockListByDate.mockReset().mockResolvedValue([]);
  mockAdd.mockReset().mockResolvedValue(completion);
  mockRemove.mockReset().mockResolvedValue(undefined);
});

it('loads completions for the date', async () => {
  mockListByDate.mockResolvedValue([completion]);
  const { result } = await renderHook(() => useCompletions(DATE));
  await waitFor(() => expect(result.current.completions).toEqual([completion]));
  expect(mockListByDate).toHaveBeenCalledWith(DATE);
});

it('toggle adds then removes', async () => {
  const { result } = await renderHook(() => useCompletions(DATE));
  await waitFor(() => expect(mockListByDate).toHaveBeenCalled());

  await act(async () => {
    await result.current.toggle({ sourceType: 'task', sourceId: 't1' });
  });
  expect(mockAdd).toHaveBeenCalledWith(
    expect.objectContaining({ date: DATE, sourceType: 'task', sourceId: 't1', productId: null }),
  );

  mockListByDate.mockResolvedValue([completion]);
  await act(async () => {
    await result.current.reload();
  });
  await act(async () => {
    await result.current.toggle({ sourceType: 'task', sourceId: 't1' });
  });
  expect(mockRemove).toHaveBeenCalledWith(DATE, 'task', 't1');
});

it('has checks presence', async () => {
  mockListByDate.mockResolvedValue([completion]);
  const { result } = await renderHook(() => useCompletions(DATE));
  await waitFor(() => expect(result.current.completions.length).toBe(1));
  expect(result.current.has('task', 't1')).toBe(true);
  expect(result.current.has('task', 'nope')).toBe(false);
});
