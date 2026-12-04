import { render, screen } from '@testing-library/react-native';

import HojeScreen from '@/app/(tabs)/hoje';
import RotinasScreen from '@/app/(tabs)/rotinas';
import NewRoutineScreen from '@/app/routine/new';
import { strings } from '@/i18n/pt-BR';

jest.mock('@/hooks/use-routines', () => ({
  useRoutines: () => ({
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
  }),
}));
jest.mock('@/hooks/use-routine-progress', () => ({
  useRoutineProgress: () => ({
    progress: {},
    loading: false,
    error: null,
    reload: jest.fn(),
  }),
}));
jest.mock('@/hooks/use-today', () => ({
  useToday: () => ({
    date: '2026-12-02',
    items: [],
    loading: false,
    error: null,
    reload: jest.fn(),
    toggle: jest.fn(),
  }),
}));
jest.mock('@/hooks/use-tasks', () => ({
  useTasks: () => ({
    tasks: [],
    habits: [],
    loading: false,
    error: null,
    reload: jest.fn(),
    createTask: jest.fn(),
    updateTask: jest.fn(),
    setActive: jest.fn(),
    deleteTask: jest.fn(),
  }),
}));

it('Rotinas screen renders', async () => {
  await render(<RotinasScreen />);
  expect(screen.getByRole('header', { name: strings.rotinas.myRoutines })).toBeOnTheScreen();
  expect(screen.getByRole('button', { name: strings.rotinas.new })).toBeOnTheScreen();
  expect(screen.getByText(strings.rotinas.empty)).toBeOnTheScreen();
});

it('Hoje screen renders', async () => {
  await render(<HojeScreen />);
  expect(screen.getByText(strings.tabs.hoje)).toBeOnTheScreen();
  expect(screen.getByText(strings.hoje.empty)).toBeOnTheScreen();
});

it('New routine screen renders', async () => {
  await render(<NewRoutineScreen />);
  expect(screen.getByText(strings.rotinas.new)).toBeOnTheScreen();
  expect(screen.getByRole('button', { name: strings.rotinas.save })).toBeOnTheScreen();
});
