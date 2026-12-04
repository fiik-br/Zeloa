import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';

import EditRoutineScreen from '@/app/routine/[id]/edit';
import EditTaskScreen from '@/app/task/[id]';
import NewTaskScreen from '@/app/task/new';
import type { Routine } from '@/db/repositories/routine-repository';
import type { Task } from '@/db/repositories/task-repository';
import { strings } from '@/i18n/pt-BR';

jest.mock('expo-router', () => ({
  useLocalSearchParams: () => ({ id: 'r1', mode: 'habit' }),
  router: { back: jest.fn(), push: jest.fn() },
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
const mockUseRoutines = {
  routines: [routine],
  loading: false,
  error: null,
  reload: jest.fn(),
  createRoutine: jest.fn(),
  updateRoutine: jest.fn(),
  replaceSteps: jest.fn(),
  deleteRoutine: jest.fn(),
  listSteps: jest.fn().mockResolvedValue([]),
  getRoutine: jest.fn().mockResolvedValue(routine),
};
jest.mock('@/hooks/use-routines', () => ({ useRoutines: () => mockUseRoutines }));

const task: Task = {
  id: 'r1',
  title: 'Hidratar',
  description: '',
  category: 'skin',
  recurrenceType: 'every_n_days',
  recurrenceConfig: { everyNDays: 2, dayOfMonth: 5 },
  timeOfDay: 'morning',
  reminderTime: null,
  active: true,
  isPreset: false,
  createdAt: new Date().toISOString(),
};
const mockUseTasks = {
  tasks: [task],
  habits: [],
  loading: false,
  error: null,
  reload: jest.fn(),
  createTask: jest.fn(),
  updateTask: jest.fn(),
  setActive: jest.fn(),
  deleteTask: jest.fn(),
};
jest.mock('@/hooks/use-tasks', () => ({ useTasks: () => mockUseTasks }));

it('renders routine edit and saves', async () => {
  await render(<EditRoutineScreen />);
  await screen.findByDisplayValue('Pele');
  await fireEvent.press(screen.getByRole('button', { name: strings.rotinas.save }));
  await waitFor(() => expect(mockUseRoutines.updateRoutine).toHaveBeenCalled());
  expect(mockUseRoutines.replaceSteps).toHaveBeenCalled();
});

it('deletes routine', async () => {
  await render(<EditRoutineScreen />);
  await screen.findByDisplayValue('Pele');
  await fireEvent.press(screen.getByRole('button', { name: strings.rotinas.delete }));
  await waitFor(() => expect(mockUseRoutines.deleteRoutine).toHaveBeenCalledWith('r1'));
});

it('renders task edit with recurrence config', async () => {
  await render(<EditTaskScreen />);
  await screen.findByDisplayValue('Hidratar');
  expect(screen.getByText(strings.tarefas.everyNDays)).toBeOnTheScreen();
});

it('deletes task', async () => {
  await render(<EditTaskScreen />);
  await screen.findByDisplayValue('Hidratar');
  await fireEvent.press(screen.getByRole('button', { name: strings.tarefas.delete }));
  await waitFor(() => expect(mockUseTasks.deleteTask).toHaveBeenCalledWith('r1'));
});

it('renders task/new habit mode', async () => {
  await render(<NewTaskScreen />);
  expect(screen.getByText(strings.habitos.new)).toBeOnTheScreen();
});
