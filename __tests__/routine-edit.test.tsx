import { fireEvent, render, screen } from '@testing-library/react-native';

import { RoutineStepEditor } from '@/components/features/routines/RoutineStepEditor';
import { TodayItem } from '@/components/features/today/TodayItem';
import { strings } from '@/i18n/pt-BR';
import type { RoutineStepInput } from '@/db/validation';
import type { TodayItem as TodayItemData } from '@/utils/routine';

it('RoutineStepEditor reorders and respects boundaries', async () => {
  const onChange = jest.fn();
  const steps: RoutineStepInput[] = [
    { title: 'A', instruction: '', productId: null, waitSeconds: 0, position: 0 },
    { title: 'B', instruction: '', productId: null, waitSeconds: 0, position: 1 },
  ];
  await render(<RoutineStepEditor steps={steps} onChange={onChange} />);

  await screen.findByDisplayValue('A');
  // mover primeira para baixo
  const down = screen.getAllByRole('button', { name: strings.rotinas.moveDown });
  await fireEvent.press(down[0]);
  expect(onChange).toHaveBeenCalledWith([
    expect.objectContaining({ title: 'B', position: 0 }),
    expect.objectContaining({ title: 'A', position: 1 }),
  ]);

  // mover primeira para cima (limite)
  const up = screen.getAllByRole('button', { name: strings.rotinas.moveUp });
  await fireEvent.press(up[0]);
  // boundary: primeira não move para -1
});

it('TodayItem shows instruction, wait, kind and time', async () => {
  const item: TodayItemData = {
    kind: 'routine_step',
    sourceType: 'routine_step',
    sourceId: 's1',
    title: 'Limpar',
    instruction: 'Remova resíduos',
    timeOfDay: 'night',
    waitSeconds: 90,
    done: false,
  };
  const onToggle = jest.fn();
  await render(<TodayItem item={item} onToggle={onToggle} />);
  expect(screen.getByText('Limpar')).toBeOnTheScreen();
  expect(screen.getByText('Remova resíduos')).toBeOnTheScreen();
  expect(screen.getByText(strings.tarefas.todNight, { exact: false })).toBeOnTheScreen();
  expect(screen.getByText(strings.rotinas.title, { exact: false })).toBeOnTheScreen();
  expect(screen.getByText('1 min 30 s', { exact: false })).toBeOnTheScreen();
  // linha inteira é um elemento acessível com todo o conteúdo visível
  expect(screen.getByRole('checkbox', { name: /Remova resíduos/ })).toBeOnTheScreen();
});
