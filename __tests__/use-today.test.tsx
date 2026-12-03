import { act, renderHook, waitFor } from '@testing-library/react-native';

import type { Routine, RoutineStep } from '@/db/repositories/routine-repository';
import type { Task } from '@/db/repositories/task-repository';
import { useToday } from '@/hooks/use-today';
import { todayLocalDateKey } from '@/utils/date';
import type { TodayItem } from '@/utils/routine';

const mockRoutineList = jest.fn();
const mockListSteps = jest.fn();
const mockTaskList = jest.fn();
const mockCompletionListByDate = jest.fn();
const mockAdd = jest.fn();
const mockRemove = jest.fn();

jest.mock('drizzle-orm/expo-sqlite', () => ({ drizzle: () => ({}) }));
jest.mock('@/db/repositories/routine-repository', () => ({
  createRoutineRepository: () => ({ list: mockRoutineList, listSteps: mockListSteps }),
}));
jest.mock('@/db/repositories/task-repository', () => ({
  createTaskRepository: () => ({ list: mockTaskList }),
}));
jest.mock('@/db/repositories/completion-repository', () => ({
  createCompletionRepository: () => ({
    listByDate: mockCompletionListByDate,
    add: mockAdd,
    remove: mockRemove,
  }),
}));

const routine: Routine = {
  id: 'r1',
  name: 'Pele',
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
  title: 'Limpar',
  instruction: '',
  productId: null,
  waitSeconds: 0,
};
const habit: Task = {
  id: 'h1',
  title: 'Água',
  description: '',
  category: 'habit',
  recurrenceType: 'daily',
  recurrenceConfig: {},
  timeOfDay: 'any',
  reminderTime: null,
  active: true,
  isPreset: false,
  createdAt: new Date().toISOString(),
};

beforeEach(() => {
  mockRoutineList.mockReset().mockResolvedValue([routine]);
  mockListSteps.mockReset().mockResolvedValue([step]);
  mockTaskList.mockReset().mockResolvedValue([habit]);
  mockCompletionListByDate.mockReset().mockResolvedValue([]);
  mockAdd.mockReset().mockResolvedValue(undefined);
  mockRemove.mockReset().mockResolvedValue(undefined);
});

it('builds today items from routines and habits', async () => {
  const { result } = await renderHook(() => useToday());
  await waitFor(() => expect(result.current.loading).toBe(false));
  expect(result.current.date).toBe(todayLocalDateKey());
  const kinds = result.current.items.map((i: TodayItem) => i.sourceType);
  expect(kinds).toContain('routine_step');
  expect(kinds).toContain('habit');
  expect(result.current.items.find((i) => i.sourceId === 's1')?.done).toBe(false);
});

it('toggle marks done and reloads', async () => {
  const { result } = await renderHook(() => useToday());
  await waitFor(() => expect(result.current.items.length).toBeGreaterThan(0));
  await act(async () => {
    await result.current.toggle(result.current.items[0]);
  });
  expect(mockAdd).toHaveBeenCalled();
});

it('done reflects existing completion', async () => {
  mockCompletionListByDate.mockResolvedValue([
    {
      id: 'c',
      date: todayLocalDateKey(),
      sourceType: 'routine_step',
      sourceId: 's1',
      productId: null,
      completedAt: new Date().toISOString(),
    },
  ]);
  const { result } = await renderHook(() => useToday());
  await waitFor(() => expect(result.current.items.length).toBeGreaterThan(0));
  expect(result.current.items.find((i) => i.sourceId === 's1')?.done).toBe(true);
});
