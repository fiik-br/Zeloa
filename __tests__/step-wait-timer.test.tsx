import { act, fireEvent, render, screen } from '@testing-library/react-native';

import { StepWaitTimer } from '@/components/features/routines/StepWaitTimer';

beforeEach(() => {
  jest.useFakeTimers();
});

afterEach(() => {
  jest.useRealTimers();
});

it('renders nothing without a wait', async () => {
  const { queryByTestId } = await render(
    <StepWaitTimer seconds={0} done={false} testID="step-1" />,
  );
  expect(queryByTestId('step-1-wait')).toBeNull();
});

it('starts, counts down and finishes', async () => {
  await render(<StepWaitTimer seconds={90} done={false} testID="step-2" />);

  const startButton = screen.getByTestId('step-2-wait');
  expect(startButton.props.accessibilityLabel).toContain('Iniciar espera');

  await fireEvent.press(startButton);
  expect(screen.getByText(/Aguarde/)).toBeOnTheScreen();

  await act(async () => {
    jest.advanceTimersByTime(1000);
  });
  expect(screen.getByText(/Aguarde/)).toBeOnTheScreen();

  await act(async () => {
    jest.advanceTimersByTime(90_000);
  });
  expect(screen.getByText('Tempo concluído')).toBeOnTheScreen();
});

it('cancels the countdown', async () => {
  await render(<StepWaitTimer seconds={30} done={false} testID="step-3" />);
  await fireEvent.press(screen.getByTestId('step-3-wait'));
  await fireEvent.press(screen.getByTestId('step-3-wait-cancel'));
  expect(screen.getByText(/Iniciar espera/)).toBeOnTheScreen();
});

it('is disabled when the step is already done', async () => {
  await render(<StepWaitTimer seconds={30} done disabled testID="step-4" />);
  expect(screen.getByTestId('step-4-wait').props.accessibilityState?.disabled).toBe(true);
});
