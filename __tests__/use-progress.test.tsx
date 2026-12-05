import { renderHook, waitFor } from '@testing-library/react-native';

import type { Routine } from '@/db/repositories/routine-repository';
import type { Task } from '@/db/repositories/task-repository';
import { useProgress } from '@/hooks/use-progress';
import { strings } from '@/i18n/pt-BR';
import { toLocalDateKey, addDaysTo, parseLocalDateKey, todayLocalDateKey } from '@/utils/date';

const mockRoutineList = jest.fn();
const mockListStepOwners = jest.fn();
const mockTaskList = jest.fn();
const mockListBetween = jest.fn();

jest.mock('drizzle-orm/expo-sqlite', () => ({ drizzle: () => ({}) }));
jest.mock('@/db/repositories/routine-repository', () => ({
  createRoutineRepository: () => ({ list: mockRoutineList, listStepOwners: mockListStepOwners }),
}));
jest.mock('@/db/repositories/task-repository', () => ({
  createTaskRepository: () => ({ list: mockTaskList }),
}));
jest.mock('@/db/repositories/completion-repository', () => ({
  createCompletionRepository: () => ({ listBetween: mockListBetween }),
}));

const routine: Routine = {
  id: 'r1',
  name: 'Pele manhã',
  kind: 'skin',
  period: 'morning',
  daysOfWeek: [],
  reminderTime: null,
  accent: 'lavanda',
  icon: 'sparkles',
  active: true,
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

function completion(date: string, sourceType: 'routine_step' | 'habit' | 'task', sourceId: string) {
  return {
    id: `c-${date}-${sourceId}`,
    date,
    sourceType,
    sourceId,
    productId: null,
    completedAt: new Date().toISOString(),
  };
}

const today = todayLocalDateKey();
const yesterday = toLocalDateKey(addDaysTo(parseLocalDateKey(today), -1));

beforeEach(() => {
  mockRoutineList.mockReset().mockResolvedValue([routine]);
  mockListStepOwners.mockReset().mockResolvedValue([
    { id: 's1', routineId: 'r1' },
    { id: 's2', routineId: 'r1' },
  ]);
  mockTaskList.mockReset().mockResolvedValue([habit]);
  mockListBetween
    .mockReset()
    .mockResolvedValue([
      completion(today, 'routine_step', 's1'),
      completion(today, 'habit', 'h1'),
      completion(yesterday, 'routine_step', 's1'),
    ]);
});

it('computes streak, summary, by-type counts and daily series', async () => {
  const { result } = await renderHook(() => useProgress(7));

  await waitFor(() => expect(result.current.loading).toBe(false));
  expect(result.current.error).toBeNull();

  // 3 itens agendados por dia (2 etapas + 1 hábito), 2 concluídos hoje, 1 ontem
  expect(result.current.days).toHaveLength(7);
  const todayStats = result.current.days.find((day) => day.dateKey === today);
  expect(todayStats?.scheduled).toBe(3);
  expect(todayStats?.done).toBe(2);
  expect(result.current.streak).toEqual({ current: 2, best: 2 });
  expect(result.current.byType).toEqual({ routine: 2, habit: 1, task: 0 });
  expect(result.current.summary.activeDays).toBeGreaterThanOrEqual(2);
  expect(result.current.summary.totalDone).toBe(3);
});

it('excludes completions outside the period from type counts', async () => {
  const outside = completion('2000-01-01', 'task', 't-old');
  mockListBetween.mockResolvedValue([completion(today, 'habit', 'h1'), outside]);

  const { result } = await renderHook(() => useProgress(7));
  await waitFor(() => expect(result.current.loading).toBe(false));
  // streak considera todo o histórico (2 dias), mas byType só o período
  expect(result.current.byType).toEqual({ routine: 0, habit: 1, task: 0 });
});

it('surfaces an error when loading fails', async () => {
  mockRoutineList.mockRejectedValue(new Error('boom'));

  const { result } = await renderHook(() => useProgress(7));
  await waitFor(() => expect(result.current.error).toBe(strings.progresso.loadError));
  expect(result.current.loading).toBe(false);
});
