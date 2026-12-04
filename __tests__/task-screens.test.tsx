import { render, screen } from '@testing-library/react-native';

import NewTaskScreen from '@/app/task/new';
import EditTaskScreen from '@/app/task/[id]';
import EditRoutineScreen from '@/app/routine/[id]/edit';
import { strings } from '@/i18n/pt-BR';
import type { Task } from '@/db/repositories/task-repository';

const task: Task = {
  id: 't1',
  title: 'Hidratar',
  description: '',
  category: 'skin',
  recurrenceType: 'every_n_days',
  recurrenceConfig: { everyNDays: 2 },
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

const mockRoutines = {
  routines: [],
  loading: false,
  error: null,
  reload: jest.fn(),
  createRoutine: jest.fn(),
  updateRoutine: jest.fn(),
  replaceSteps: jest.fn(),
  deleteRoutine: jest.fn(),
  listSteps: jest.fn(),
  getRoutine: jest.fn(),
};
jest.mock('@/hooks/use-routines', () => ({ useRoutines: () => mockRoutines }));

it('renders task/new', async () => {
  await render(<NewTaskScreen />);
  expect(screen.getByText(strings.tarefas.new)).toBeOnTheScreen();
});

it('renders task/[id] edit', async () => {
  await render(<EditTaskScreen />);
  expect(screen.getByText(strings.rotinas.edit)).toBeOnTheScreen();
});

it('renders routine/[id] edit', async () => {
  await render(<EditRoutineScreen />);
  expect(screen.getByText(strings.rotinas.edit)).toBeOnTheScreen();
});
