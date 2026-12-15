import { fireEvent, render, screen } from '@testing-library/react-native';

import { ReminderCard } from '@/components/features/reminders/ReminderCard';
import { strings } from '@/i18n/pt-BR';

const mockUseReminders = {
  enabled: false as boolean | null,
  busy: false,
  error: null as string | null,
  enable: jest.fn(),
  disable: jest.fn(),
  refresh: jest.fn(),
};

jest.mock('@/hooks/use-reminders', () => ({
  useReminders: () => mockUseReminders,
}));

beforeEach(() => {
  mockUseReminders.enabled = false;
  mockUseReminders.busy = false;
  mockUseReminders.error = null;
  mockUseReminders.enable = jest.fn();
  mockUseReminders.disable = jest.fn();
  jest.clearAllMocks();
});

it('offers to enable reminders when permission is missing', async () => {
  await render(<ReminderCard />);
  expect(screen.getByText(strings.produtos.remindersTitle)).toBeOnTheScreen();
  await fireEvent.press(screen.getByTestId('reminders-enable-button'));
  expect(mockUseReminders.enable).toHaveBeenCalled();
});

it('offers to disable reminders when enabled', async () => {
  mockUseReminders.enabled = true;
  await render(<ReminderCard />);
  expect(screen.getByText(strings.produtos.remindersScheduled)).toBeOnTheScreen();
  await fireEvent.press(screen.getByTestId('reminders-disable-button'));
  expect(mockUseReminders.disable).toHaveBeenCalled();
});

it('shows errors', async () => {
  mockUseReminders.error = strings.produtos.loadError;
  await render(<ReminderCard />);
  expect(screen.getByText(strings.produtos.loadError)).toBeOnTheScreen();
});
