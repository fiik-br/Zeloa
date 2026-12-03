import { fireEvent, render, screen } from '@testing-library/react-native';
import { router } from 'expo-router';
import { Alert } from 'react-native';

import RotinasScreen from '@/app/(tabs)/rotinas';
import type { Routine } from '@/db/repositories/routine-repository';

const routine: Routine = {
  id: 'r1',
  name: 'Pele da manhã',
  kind: 'skin',
  period: 'morning',
  daysOfWeek: [],
  reminderTime: null,
  accent: 'lavanda',
  icon: 'sparkles',
  active: true,
};

const mockRoutines = {
  routines: [routine],
  loading: false,
  error: null as string | null,
  reload: jest.fn(),
};
const mockProgress = {
  progress: { r1: { done: 1, total: 3 } },
};

jest.mock('@/hooks/use-routines', () => ({ useRoutines: () => mockRoutines }));
jest.mock('@/hooks/use-routine-progress', () => ({ useRoutineProgress: () => mockProgress }));

jest.mock('expo-router', () => ({
  router: { push: jest.fn(), back: jest.fn() },
  useLocalSearchParams: () => ({}),
}));

const mockPush = router.push as jest.Mock;

beforeEach(() => {
  mockRoutines.routines = [routine];
  mockRoutines.loading = false;
  mockRoutines.error = null;
  mockRoutines.reload = jest.fn();
  mockProgress.progress = { r1: { done: 1, total: 3 } };
  jest.clearAllMocks();
});

it('renders the grid with the daily progress of each routine', async () => {
  await render(<RotinasScreen />);

  expect(screen.getByText('Minhas rotinas')).toBeOnTheScreen();
  expect(screen.getByText('Pele da manhã')).toBeOnTheScreen();
  expect(screen.getByText('1/3 hoje')).toBeOnTheScreen();
});

it('opens the routine area when a block is pressed', async () => {
  await render(<RotinasScreen />);

  await fireEvent.press(screen.getByText('Pele da manhã'));

  expect(mockPush).toHaveBeenCalledWith('/routine/r1');
});

it('creates a routine from the empty state', async () => {
  mockRoutines.routines = [];
  await render(<RotinasScreen />);

  expect(screen.getAllByText('Minhas rotinas').length).toBeGreaterThan(0);
  await fireEvent.press(screen.getByRole('button', { name: 'Nova rotina' }));
  expect(mockPush).toHaveBeenCalledWith('/routine/new');
});

it('opens the new routine screen from the grid button', async () => {
  await render(<RotinasScreen />);

  await fireEvent.press(screen.getByTestId('new-routine-button'));

  expect(mockPush).toHaveBeenCalledWith('/routine/new');
});

it('shows the loading state', async () => {
  mockRoutines.loading = true;
  await render(<RotinasScreen />);

  expect(screen.getByText('Carregando…')).toBeOnTheScreen();
});

it('shows the error and retries', async () => {
  mockRoutines.error = 'Não foi possível carregar suas rotinas.';
  await render(<RotinasScreen />);

  expect(screen.getByText('Não foi possível carregar suas rotinas.')).toBeOnTheScreen();
  await fireEvent.press(screen.getByRole('button', { name: 'Tentar novamente' }));
  expect(mockRoutines.reload).toHaveBeenCalled();
});

it('warns that reminders are coming later', async () => {
  const alertSpy = jest.spyOn(Alert, 'alert').mockImplementation(() => undefined);
  await render(<RotinasScreen />);

  await fireEvent.press(screen.getByTestId('reminders-button'));

  expect(alertSpy).toHaveBeenCalledWith(
    'Lembretes a caminho',
    'Os lembretes offline chegam na próxima fase do Zeloa.',
    expect.any(Array),
  );
  alertSpy.mockRestore();
});
