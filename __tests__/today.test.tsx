import { fireEvent, render, screen } from '@testing-library/react-native';

import { RoutineBlock } from '@/components/features/routines/RoutineBlock';
import { TodayList } from '@/components/features/today/TodayList';
import {
  kindAppearance,
  TodayItem as TodayItemComponent,
} from '@/components/features/today/TodayItem';
import type { Routine } from '@/db/repositories/routine-repository';
import { strings } from '@/i18n/pt-BR';
import { useUiStore } from '@/store/ui-store';
import { colors } from '@/theme';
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
  await fireEvent.press(screen.getByRole('checkbox', { name: /Limpar/ }));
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
  expect(screen.getByText(strings.habitos.title, { exact: false })).toBeOnTheScreen();
  expect(screen.getByText(strings.tarefas.todAny, { exact: false })).toBeOnTheScreen();
});

it('TodayItem uses the theme chip of each kind', async () => {
  const routineItem: TodayItem = { ...item, kind: 'routine_step' };
  const habitItem: TodayItem = { ...item, kind: 'habit', sourceType: 'habit' };
  const taskItem: TodayItem = { ...item, kind: 'task', sourceType: 'task' };

  const routineAppearance = kindAppearance(routineItem.kind, colors.light);
  const habitAppearance = kindAppearance(habitItem.kind, colors.light);
  const taskAppearance = kindAppearance(taskItem.kind, colors.light);

  expect(routineAppearance.soft).toBe(colors.light.primarySoft);
  expect(habitAppearance.soft).toBe(colors.light.successSoft);
  expect(taskAppearance.soft).toBe(colors.light.surfaceMuted);
  expect(taskAppearance.deep).toBe(colors.light.textMuted);
  expect(taskAppearance.icon).toBe('check-square');
});

it('TodayItem chip follows the dark theme', async () => {
  const darkAppearance = kindAppearance('routine_step', colors.dark);
  expect(darkAppearance.soft).toBe(colors.dark.primarySoft);
  expect(darkAppearance.deep).toBe(colors.dark.primary);
});

it('TodayItem renders in dark mode', async () => {
  useUiStore.getState().setThemeMode('dark');
  await render(<TodayItemComponent item={item} onToggle={jest.fn()} />);
  expect(screen.getByText('Limpar')).toBeOnTheScreen();
  // chip usa token de tema (não cor fixa) no modo escuro
  expect(screen.getByTestId('care-check-s1-chip')).toHaveStyle({
    backgroundColor: colors.dark.primarySoft,
  });
});

afterEach(() => {
  useUiStore.getState().setThemeMode('system');
});

it('TodayItem labels a task item', async () => {
  const taskItem: TodayItem = { ...item, kind: 'task', sourceType: 'task' };
  await render(<TodayItemComponent item={taskItem} onToggle={jest.fn()} />);
  expect(screen.getByText(strings.tarefas.title, { exact: false })).toBeOnTheScreen();
});

it('CareStepRow shows a pressed state', async () => {
  await render(<TodayItemComponent item={item} onToggle={jest.fn()} />);
  const grantEvent = {
    persist: () => undefined,
    nativeEvent: { touches: [], changedTouches: [], pageX: 0, pageY: 0, target: 0, timestamp: 0 },
  };
  await fireEvent(screen.getByTestId('care-check-s1'), 'responderGrant', grantEvent);
  expect(screen.getByTestId('care-check-s1')).toHaveStyle({ opacity: 0.85 });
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
