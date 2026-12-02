import { act, renderHook, waitFor } from '@testing-library/react-native';

import type { Task } from '@/db/repositories/task-repository';
import { useTasks } from '@/hooks/use-tasks';

const mockList = jest.fn();
const mockCreate = jest.fn();
const mockUpdate = jest.fn();
const mockSetActive = jest.fn();
const mockDelete = jest.fn();

jest.mock('drizzle-orm/expo-sqlite', () => ({ drizzle: () => ({}) }));
jest.mock('@/db/repositories/task-repository', () => ({
  createTaskRepository: () => ({
    list: mockList,
    create: mockCreate,
    update: mockUpdate,
    setActive: mockSetActive,
    delete: mockDelete,
  }),
}));

const task: Task = {
  id: 't1',
  title: 'Hidratar',
  description: '',
  category: 'skin',
  recurrenceType: 'daily',
  recurrenceConfig: {},
  timeOfDay: 'any',
  reminderTime: null,
  active: true,
  isPreset: false,
  createdAt: new Date().toISOString(),
};
const habit: Task = { ...task, id: 'h1', title: 'Água', category: 'habit' };

beforeEach(() => {
  mockList.mockReset().mockResolvedValue([task, habit]);
  mockCreate.mockReset().mockResolvedValue(task);
  mockUpdate.mockReset().mockResolvedValue(task);
  mockSetActive.mockReset().mockResolvedValue(task);
  mockDelete.mockReset().mockResolvedValue(undefined);
});

it('separates tasks and habits', async () => {
  const { result } = await renderHook(() => useTasks());
  await waitFor(() => expect(result.current.tasks).toEqual([task]));
  expect(result.current.habits).toEqual([habit]);
});

it('creates, updates, toggles, deletes', async () => {
  const { result } = await renderHook(() => useTasks());
  await waitFor(() => expect(mockList).toHaveBeenCalled());

  await act(async () => {
    await result.current.createTask({ title: 'Hidratar' });
  });
  expect(mockCreate).toHaveBeenCalledWith({ title: 'Hidratar' });

  await act(async () => {
    await result.current.updateTask('t1', { title: 'X' });
  });
  expect(mockUpdate).toHaveBeenCalledWith('t1', { title: 'X' });

  await act(async () => {
    await result.current.setActive('t1', false);
  });
  expect(mockSetActive).toHaveBeenCalledWith('t1', false);

  await act(async () => {
    await result.current.deleteTask('t1');
  });
  expect(mockDelete).toHaveBeenCalledWith('t1');
});
