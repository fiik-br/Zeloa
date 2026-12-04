import { fireEvent, render, screen } from '@testing-library/react-native';

import { WeekStrip } from '@/components/features/routines/WeekStrip';

const weekStart = new Date(2026, 10, 30);
const todayKey = '2026-12-03';

function renderStrip(overrides: Partial<React.ComponentProps<typeof WeekStrip>> = {}) {
  return render(
    <WeekStrip
      weekStart={weekStart}
      selectedKey={todayKey}
      todayKey={todayKey}
      doneKeys={new Set(['2026-12-01'])}
      onSelect={jest.fn()}
      onShiftWeek={jest.fn()}
      {...overrides}
    />,
  );
}

it('renders the seven days of the week', async () => {
  await renderStrip();

  expect(screen.getByText('Dezembro 2026')).toBeOnTheScreen();
  expect(screen.getByTestId('day-2026-11-30')).toBeOnTheScreen();
  expect(screen.getByTestId('day-2026-12-06')).toBeOnTheScreen();
  expect(screen.getAllByText('QUI')).toHaveLength(1);
});

it('selects a day', async () => {
  const onSelect = jest.fn();
  await renderStrip({ onSelect });

  await fireEvent.press(screen.getByTestId('day-2026-12-02'));

  expect(onSelect).toHaveBeenCalledWith('2026-12-02');
});

it('shifts the displayed week', async () => {
  const onShiftWeek = jest.fn();
  await renderStrip({ onShiftWeek });

  await fireEvent.press(screen.getByTestId('week-previous'));
  await fireEvent.press(screen.getByTestId('week-next'));

  expect(onShiftWeek).toHaveBeenNthCalledWith(1, -1);
  expect(onShiftWeek).toHaveBeenNthCalledWith(2, 1);
});
