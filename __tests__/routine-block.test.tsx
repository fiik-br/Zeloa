import { fireEvent, render, screen } from '@testing-library/react-native';

import { RoutineBlock } from '@/components/features/routines/RoutineBlock';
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

it('RoutineBlock renders name, kind, period and today progress', async () => {
  await render(<RoutineBlock routine={routine} stepsTotal={4} stepsDone={2} onPress={jest.fn()} />);

  expect(screen.getByText('Pele da manhã')).toBeOnTheScreen();
  expect(screen.getByText('Pele · Manhã · 4 etapas')).toBeOnTheScreen();
  expect(screen.getByText('2/4 hoje')).toBeOnTheScreen();
});

it('RoutineBlock opens the routine area', async () => {
  const onPress = jest.fn();
  await render(<RoutineBlock routine={routine} stepsTotal={0} stepsDone={0} onPress={onPress} />);

  await fireEvent.press(screen.getByTestId('routine-block-r1'));

  expect(onPress).toHaveBeenCalledWith(routine);
});

it('RoutineBlock marks paused routines', async () => {
  await render(
    <RoutineBlock
      routine={{ ...routine, active: false, period: 'weekly', kind: 'hair' }}
      stepsTotal={3}
      stepsDone={0}
      onPress={jest.fn()}
    />,
  );

  expect(screen.getByText('Pausada')).toBeOnTheScreen();
  expect(screen.getByText('Cabelo · Semanal · 3 etapas')).toBeOnTheScreen();
});
