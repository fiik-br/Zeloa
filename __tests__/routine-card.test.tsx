import { fireEvent, render, screen } from '@testing-library/react-native';

import { RoutineCard } from '@/components/features/routines/RoutineCard';
import type { Routine } from '@/db/repositories/routine-repository';
import { strings } from '@/i18n/pt-BR';

const routine: Routine = {
  id: 'r1',
  name: 'Pele',
  kind: 'hair',
  period: 'weekly',
  daysOfWeek: [1, 3],
  reminderTime: null,
  accent: 'lavanda',
  icon: 'sparkles',
  active: false,
};

it('RoutineCard renders kind, period, days and toggles active', async () => {
  const onPress = jest.fn();
  const onToggleActive = jest.fn();
  await render(<RoutineCard routine={routine} onPress={onPress} onToggleActive={onToggleActive} />);
  expect(screen.getByText(/Cabelo/)).toBeOnTheScreen();
  expect(screen.getByText(/Semanal/)).toBeOnTheScreen();
  expect(screen.getByText(/Seg/)).toBeOnTheScreen();
  await fireEvent.press(screen.getByRole('button', { name: strings.rotinas.active }));
  expect(onToggleActive).toHaveBeenCalledWith('r1', true);
});

it('RoutineCard every-day empty daysOfWeek', async () => {
  await render(
    <RoutineCard routine={{ ...routine, daysOfWeek: [], period: 'night', active: true }} />,
  );
  expect(screen.getByText(/Noite/)).toBeOnTheScreen();
});
