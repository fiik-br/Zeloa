import { fireEvent, render, screen } from '@testing-library/react-native';
import { router } from 'expo-router';

import RoutineAreaScreen from '@/app/routine/[id]/index';
import type { Routine } from '@/db/repositories/routine-repository';

const routine: Routine = {
  id: 'r1',
  name: 'Pele da manhã',
  kind: 'skin',
  period: 'morning',
  daysOfWeek: [],
  reminderTime: null,
  accent: 'lavanda',
  icon: 'droplet',
  active: true,
};

const steps = [
  {
    id: 's1',
    routineId: 'r1',
    position: 0,
    title: 'Lavar o rosto',
    instruction: '',
    productId: null,
    waitSeconds: 0,
  },
  {
    id: 's2',
    routineId: 'r1',
    position: 1,
    title: 'Hidratar',
    instruction: '',
    productId: null,
    waitSeconds: 0,
  },
];

const mockArea = {
  routine: routine as Routine | null,
  steps,
  loading: false,
  error: null as string | null,
  selectedKey: '2026-12-03',
  todayKey: '2026-12-03',
  weekStart: new Date(2026, 10, 30),
  doneKeys: new Set<string>(['2026-12-02']),
  doneStepIds: new Set<string>(['s1']),
  progress: { done: 1, total: 2 },
  isFuture: false,
  isScheduled: true,
  paused: false,
  selectDay: jest.fn(),
  shiftWeekBy: jest.fn(),
  toggleStep: jest.fn(),
  reload: jest.fn(),
};

jest.mock('@/hooks/use-routine-area', () => ({
  useRoutineArea: () => mockArea,
}));

jest.mock('expo-router', () => ({
  router: { push: jest.fn(), back: jest.fn() },
  useLocalSearchParams: () => ({ id: 'r1' }),
}));

beforeEach(() => {
  mockArea.routine = routine;
  mockArea.steps = steps;
  mockArea.loading = false;
  mockArea.error = null;
  mockArea.doneStepIds = new Set<string>(['s1']);
  mockArea.doneKeys = new Set<string>(['2026-12-02']);
  mockArea.paused = false;
  mockArea.isFuture = false;
  mockArea.isScheduled = true;
  mockArea.selectedKey = '2026-12-03';
  mockArea.progress = { done: 1, total: 2 };
  mockArea.selectDay = jest.fn();
  mockArea.shiftWeekBy = jest.fn();
  mockArea.toggleStep = jest.fn();
  jest.clearAllMocks();
});

it('renders the routine heading, week strip, hero and care list', async () => {
  await render(<RoutineAreaScreen />);

  expect(screen.getByText('Pele da manhã · Pele · Manhã')).toBeOnTheScreen();
  expect(screen.getAllByText('Cuidados de hoje').length).toBeGreaterThan(0);
  expect(screen.getByText('Um tempo pra você')).toBeOnTheScreen();
  expect(screen.getByText('1 de 2 de cuidados concluídos')).toBeOnTheScreen();
  expect(screen.getByText('Lavar o rosto')).toBeOnTheScreen();
  expect(screen.getByText('Hidratar')).toBeOnTheScreen();
});

it('toggles a care of the selected day', async () => {
  await render(<RoutineAreaScreen />);

  await fireEvent.press(screen.getByTestId('care-check-Hidratar'));

  expect(mockArea.toggleStep).toHaveBeenCalledWith('s2');
});

it('shows the paused banner and blocks toggles', async () => {
  mockArea.paused = true;
  await render(<RoutineAreaScreen />);

  expect(screen.getByText('Rotina pausada')).toBeOnTheScreen();
  await fireEvent.press(screen.getByTestId('care-check-Hidratar'));
  expect(mockArea.toggleStep).not.toHaveBeenCalled();
});

it('navigates between weeks and days', async () => {
  await render(<RoutineAreaScreen />);

  await fireEvent.press(screen.getByTestId('week-next'));
  await fireEvent.press(screen.getByTestId('day-2026-12-02'));

  expect(mockArea.shiftWeekBy).toHaveBeenCalledWith(1);
  expect(mockArea.selectDay).toHaveBeenCalledWith('2026-12-02');
});

it('shows a loading state', async () => {
  mockArea.loading = true;
  await render(<RoutineAreaScreen />);

  expect(screen.getByText('Carregando…')).toBeOnTheScreen();
});

it('shows the load error', async () => {
  mockArea.error = 'Erro ao carregar';
  await render(<RoutineAreaScreen />);

  expect(screen.getByText('Erro ao carregar')).toBeOnTheScreen();
});

it('shows the load error when the routine is missing', async () => {
  mockArea.routine = null;
  await render(<RoutineAreaScreen />);

  expect(screen.getByText('Não foi possível carregar suas rotinas.')).toBeOnTheScreen();
});

it('warns when the routine does not run on the selected day', async () => {
  mockArea.isScheduled = false;
  await render(<RoutineAreaScreen />);

  expect(screen.getByText('Esta rotina não está programada para este dia.')).toBeOnTheScreen();
});

it('warns when the routine has no care steps', async () => {
  mockArea.steps = [];
  await render(<RoutineAreaScreen />);

  expect(screen.getByText('Adicione etapas para começar a cuidar.')).toBeOnTheScreen();
});

it('shows the completed badge when every care is done', async () => {
  mockArea.doneStepIds = new Set<string>(['s1', 's2']);
  mockArea.progress = { done: 2, total: 2 };
  await render(<RoutineAreaScreen />);

  expect(screen.getByText('Completa')).toBeOnTheScreen();
});

it('goes back and opens the editor', async () => {
  await render(<RoutineAreaScreen />);

  await fireEvent.press(screen.getByTestId('area-back'));
  expect(router.back).toHaveBeenCalled();

  await fireEvent.press(screen.getByTestId('area-edit'));
  expect(router.push).toHaveBeenCalledWith('/routine/r1/edit');

  await fireEvent.press(screen.getByTestId('area-add-care'));
  expect(router.push).toHaveBeenCalledWith('/routine/r1/edit');
});
