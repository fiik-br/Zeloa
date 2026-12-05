import { fireEvent, render, screen } from '@testing-library/react-native';

import ProgressoScreen from '@/app/(tabs)/progresso';
import { strings } from '@/i18n/pt-BR';
import type { ProgressDay } from '@/utils/progress';

const days: ProgressDay[] = [
  { dateKey: '2026-12-03', scheduled: 3, done: 3, rate: 1, active: true, complete: true },
  { dateKey: '2026-12-04', scheduled: 3, done: 2, rate: 2 / 3, active: true, complete: false },
];

const mockReload = jest.fn();
const mockProgress = {
  loading: false,
  error: null as string | null,
  period: 30 as const,
  days,
  summary: {
    avgRate: (2 / 3) as number | null,
    activeDays: 2,
    completeDays: 1,
    totalDone: 5,
    totalScheduled: 6,
  },
  byType: { routine: 3, habit: 1, task: 1 },
  streak: { current: 4, best: 9 },
  reload: mockReload,
};

jest.mock('@/hooks/use-progress', () => ({
  useProgress: () => mockProgress,
}));

beforeEach(() => {
  mockProgress.loading = false;
  mockProgress.error = null;
  mockProgress.days = days;
  mockProgress.summary = {
    avgRate: 2 / 3,
    activeDays: 2,
    completeDays: 1,
    totalDone: 5,
    totalScheduled: 6,
  };
  mockProgress.byType = { routine: 3, habit: 1, task: 1 };
  mockProgress.streak = { current: 4, best: 9 };
  jest.clearAllMocks();
});

it('renders streak, summary, heatmap and type breakdown', async () => {
  await render(<ProgressoScreen />);

  expect(screen.getByRole('header', { name: strings.tabs.progresso })).toBeOnTheScreen();
  expect(screen.getByText('4')).toBeOnTheScreen();
  expect(screen.getByText(strings.progresso.streakBest.replace('{count}', '9'))).toBeOnTheScreen();
  expect(screen.getByText('67%')).toBeOnTheScreen();
  expect(screen.getByText(strings.progresso.consistency)).toBeOnTheScreen();
  expect(screen.getByText(strings.progresso.byType)).toBeOnTheScreen();
  expect(screen.getByText(strings.progresso.typeRoutine)).toBeOnTheScreen();
});

it('switches the period through the selector', async () => {
  await render(<ProgressoScreen />);

  await fireEvent.press(screen.getByTestId('period-7'));
  expect(screen.getByTestId('period-7').props.accessibilityState).toEqual({ selected: true });
});

it('shows the loading state', async () => {
  mockProgress.loading = true;
  await render(<ProgressoScreen />);
  expect(screen.getByText(strings.common.loading)).toBeOnTheScreen();
});

it('shows the error and retries', async () => {
  mockProgress.error = strings.progresso.loadError;
  await render(<ProgressoScreen />);

  expect(screen.getByText(strings.progresso.loadError)).toBeOnTheScreen();
  await fireEvent.press(screen.getByRole('button', { name: strings.common.retry }));
  expect(mockReload).toHaveBeenCalled();
});

it('shows the empty state when there is no activity', async () => {
  mockProgress.days = days.map((day) => ({
    ...day,
    scheduled: 0,
    done: 0,
    rate: null,
    active: false,
    complete: false,
  }));
  mockProgress.summary = {
    avgRate: null,
    activeDays: 0,
    completeDays: 0,
    totalDone: 0,
    totalScheduled: 0,
  };
  await render(<ProgressoScreen />);

  expect(screen.getByText(strings.progresso.emptyTitle)).toBeOnTheScreen();
});
