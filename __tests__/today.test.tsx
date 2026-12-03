import { fireEvent, render, screen } from '@testing-library/react-native';

import { RoutineList } from '@/components/features/routines/RoutineList';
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
  expect(screen.getByText(strings.tarefas.todAny)).toBeOnTheScreen();
});

it('RoutineList renders routine and toggles active', async () => {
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
  const onToggleActive = jest.fn();
  await render(<RoutineList routines={[routine]} onToggleActive={onToggleActive} />);
  expect(screen.getByText('Pele')).toBeOnTheScreen();
  await fireEvent.press(screen.getByRole('button', { name: strings.rotinas.active }));
  expect(onToggleActive).toHaveBeenCalledWith('r1', false);
});

it('RoutineList empty state', async () => {
  await render(<RoutineList routines={[]} />);
  expect(screen.getByText(strings.rotinas.empty)).toBeOnTheScreen();
});
