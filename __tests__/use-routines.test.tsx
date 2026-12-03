import { act, renderHook, waitFor } from '@testing-library/react-native';

import type { Routine, RoutineStep } from '@/db/repositories/routine-repository';
import { useRoutines } from '@/hooks/use-routines';

const mockList = jest.fn();
const mockCreate = jest.fn();
const mockUpdate = jest.fn();
const mockListSteps = jest.fn();
const mockReplaceSteps = jest.fn();
const mockDelete = jest.fn();

jest.mock('drizzle-orm/expo-sqlite', () => ({ drizzle: () => ({}) }));
jest.mock('@/db/repositories/routine-repository', () => ({
  createRoutineRepository: () => ({
    list: mockList,
    create: mockCreate,
    update: mockUpdate,
    listSteps: mockListSteps,
    replaceSteps: mockReplaceSteps,
    delete: mockDelete,
  }),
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
const step: RoutineStep = {
  id: 's1',
  routineId: 'r1',
  position: 0,
  title: 'Limpar',
  instruction: '',
  productId: null,
  waitSeconds: 0,
};

beforeEach(() => {
  mockList.mockReset().mockResolvedValue([routine]);
  mockCreate.mockReset().mockResolvedValue(routine);
  mockUpdate.mockReset().mockResolvedValue(routine);
  mockListSteps.mockReset().mockResolvedValue([step]);
  mockReplaceSteps.mockReset().mockResolvedValue([step]);
  mockDelete.mockReset().mockResolvedValue(undefined);
});

it('lists routines', async () => {
  const { result } = await renderHook(() => useRoutines());
  await waitFor(() => expect(result.current.routines).toEqual([routine]));
});

it('creates routine then replaces steps', async () => {
  const { result } = await renderHook(() => useRoutines());
  await waitFor(() => expect(mockList).toHaveBeenCalled());

  let created!: Routine;
  await act(async () => {
    created = await result.current.createRoutine(
      {
        name: 'Pele manhã',
        kind: 'skin',
        period: 'morning',
        daysOfWeek: [],
        reminderTime: null,
        accent: 'lavanda',
        icon: 'sparkles',
        active: true,
      },
      [{ title: 'Limpar', instruction: '', productId: null, waitSeconds: 0, position: 0 }],
    );
  });
  expect(mockCreate).toHaveBeenCalled();
  expect(mockReplaceSteps).toHaveBeenCalledWith('r1', [
    { title: 'Limpar', instruction: '', productId: null, waitSeconds: 0, position: 0 },
  ]);
  expect(created).toEqual(routine);
});

it('updates, replaces steps, lists steps, deletes', async () => {
  const { result } = await renderHook(() => useRoutines());
  await waitFor(() => expect(mockList).toHaveBeenCalled());

  await act(async () => {
    await result.current.updateRoutine('r1', { active: false });
  });
  expect(mockUpdate).toHaveBeenCalledWith('r1', { active: false });

  await act(async () => {
    await result.current.replaceSteps('r1', [
      { title: 'Limpar', instruction: '', productId: null, waitSeconds: 0, position: 0 },
    ]);
  });
  expect(mockReplaceSteps).toHaveBeenCalled();

  expect(await result.current.listSteps('r1')).toEqual([step]);

  await act(async () => {
    await result.current.deleteRoutine('r1');
  });
  expect(mockDelete).toHaveBeenCalledWith('r1');
});
