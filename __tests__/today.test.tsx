import { fireEvent, render, screen } from '@testing-library/react-native';

import { RoutineBlock } from '@/components/features/routines/RoutineBlock';
import { TodayList } from '@/components/features/today/TodayList';
import type { Routine } from '@/db/repositories/routine-repository';
import { strings } from '@/i18n/pt-BR';
import type { TodayItem } from '@/utils/routine';

const item: TodayItem = {
  kind: 'routine_step',
  sourceType: 'routine_step',
  sourceId: 's1',
  title: 'Limpar',
  timeOfDay: 'morning',
  done: false,
};

it('TodayList renders items and toggles', async () => {
  const onToggle = jest.fn();
  await render(<TodayList items={[item]} onToggle={onToggle} />);
  expect(screen.getByText('Limpar')).toBeOnTheScreen();
  await fireEvent.press(screen.getByRole('checkbox', { name: 'Limpar' }));
  expect(onToggle).toHaveBeenCalledWith(item);
});

it('TodayList empty state', async () => {
  await render(<TodayList items={[]} onToggle={jest.fn()} />);
  expect(screen.getByText(strings.hoje.empty)).toBeOnTheScreen();
});

it('TodayList renders habit kind and any time', async () => {
  const habit: TodayItem = {
    kind: 'habit',
    sourceType: 'habit',
    sourceId: 'h1',
    title: 'Água',
    timeOfDay: 'any',
    done: true,
  };
  await render(<TodayList items={[habit]} onToggle={jest.fn()} />);
  expect(screen.getByText(/Hábitos/)).toBeOnTheScreen();
  expect(screen.getByText(new RegExp(strings.tarefas.todAny))).toBeOnTheScreen();
});

it('RoutineBlock renders routine and opens the area', async () => {
  const routine: Routine = {
    id: 'r1',
    name: 'Pele',
    kind: 'skin',
    period: 'morning',
    daysOfWeek: [],
    reminderTime: null,
    accent: 'lavanda',
    icon: 'sparkles',
    active: true,
  };
  const onPress = jest.fn();
  await render(<RoutineBlock routine={routine} stepsTotal={2} stepsDone={1} onPress={onPress} />);
  expect(screen.getByText('Pele')).toBeOnTheScreen();
  await fireEvent.press(screen.getByTestId('routine-block-r1'));
  expect(onPress).toHaveBeenCalledWith(routine);
});
