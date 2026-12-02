import { fireEvent, render, screen } from '@testing-library/react-native';
import { Text, View } from 'react-native';

import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Checkbox } from '@/components/ui/Checkbox';
import { Chip } from '@/components/ui/Chip';
import { EmptyState } from '@/components/ui/EmptyState';
import { Input } from '@/components/ui/Input';
import { ProgressRing, clampProgress } from '@/components/ui/ProgressRing';
import { Select } from '@/components/ui/Select';
import { Sheet } from '@/components/ui/Sheet';
import { Toast } from '@/components/ui/Toast';

it('renders every Button variant and blocks disabled/loading presses', async () => {
  for (const variant of ['primary', 'secondary', 'outline', 'ghost', 'danger'] as const) {
    const { unmount } = await render(
      <Button label={variant} variant={variant} onPress={() => undefined} />,
    );
    await unmount();
  }

  const onPress = jest.fn();
  const { rerender } = await render(<Button label="Salvar" onPress={onPress} disabled />);
  await fireEvent.press(screen.getByRole('button', { name: 'Salvar' }));
  expect(onPress).not.toHaveBeenCalled();

  await rerender(<Button label="Salvar" onPress={onPress} loading />);
  await fireEvent.press(screen.getByRole('button', { name: 'Salvar' }));
  expect(onPress).not.toHaveBeenCalled();
  expect(screen.getByRole('button', { name: 'Salvar' })).toHaveProp('accessibilityState', {
    disabled: true,
    busy: true,
  });
});

it('reports Button pressed/focused states and custom accessibility text', async () => {
  await render(
    <Button
      label="Concluir"
      accessibilityLabel="Concluir tarefa"
      accessibilityHint="Marca como feita"
      onPress={() => undefined}
    />,
  );
  const button = screen.getByRole('button', { name: 'Concluir tarefa' });

  await fireEvent(button, 'pressIn');
  await fireEvent(button, 'focus');
  await fireEvent(button, 'blur');
  expect(screen.getByRole('button', { name: 'Concluir tarefa' })).toHaveProp(
    'accessibilityHint',
    'Marca como feita',
  );
});

it('supports pressed, interactive, labelled and custom-styled Card variants', async () => {
  const onPress = jest.fn();
  const { rerender } = await render(
    <Card style={{ padding: 0 }} testID="card">
      <Text>Conteúdo</Text>
    </Card>,
  );
  await rerender(
    <Card
      onPress={onPress}
      accessibilityLabel="Abrir cartão"
      accessibilityHint="Abre detalhes"
      testID="card"
    >
      <Text>Conteúdo</Text>
    </Card>,
  );

  const card = screen.getByTestId('card');
  await fireEvent(card, 'pressIn');
  await fireEvent.press(card);
  expect(onPress).toHaveBeenCalledTimes(1);
});

it('supports disabled, custom-labelled and focused Checkbox states', async () => {
  const onValueChange = jest.fn();
  const { rerender } = await render(
    <Checkbox
      label="Sono"
      value={false}
      onValueChange={onValueChange}
      accessibilityLabel="Registrar sono"
      accessibilityHint="Sono regular"
    />,
  );
  const checkbox = screen.getByRole('checkbox', { name: 'Registrar sono' });
  await fireEvent(checkbox, 'pressIn');
  await fireEvent(checkbox, 'focus');
  await fireEvent(checkbox, 'blur');

  await rerender(<Checkbox label="Sono" value={false} onValueChange={onValueChange} disabled />);
  await fireEvent.press(screen.getByRole('checkbox', { name: 'Sono' }));
  expect(onValueChange).not.toHaveBeenCalledWith(true);
});

it('supports disabled and custom-labelled Chip states', async () => {
  const onPress = jest.fn();
  await render(<Chip label="Oleosa" accessibilityLabel="Pele oleosa" onPress={onPress} disabled />);
  const chip = screen.getByRole('button', { name: 'Pele oleosa' });

  await fireEvent(chip, 'pressIn');
  await fireEvent(chip, 'focus');
  await fireEvent(chip, 'blur');
  await fireEvent.press(chip);
  expect(onPress).not.toHaveBeenCalled();
});

it('renders Input error, helper, disabled, multiline and custom styling states', async () => {
  const { rerender } = await render(
    <Input
      label="Observação"
      value=""
      helperText="Texto curto"
      multiline
      placeholder="Escreva aqui"
    />,
  );
  expect(screen.getByText('Texto curto')).toBeOnTheScreen();

  await rerender(
    <Input label="Observação" value="x" error="Campo inválido" accessibilityHint="Revise" />,
  );
  expect(screen.getByText('Campo inválido')).toBeOnTheScreen();
  expect(screen.getByLabelText('Observação')).toHaveProp(
    'accessibilityHint',
    'Revise. Campo inválido',
  );

  await rerender(<Input label="Observação" value="x" editable={false} />);
  expect(screen.getByLabelText('Observação')).toBeDisabled();
});

it('renders Select placeholder, disabled and empty-options states', async () => {
  const { rerender } = await render(
    <Select
      label="Tipo"
      value={null}
      options={[]}
      onValueChange={() => undefined}
      placeholder="Escolha"
    />,
  );
  expect(screen.getByRole('button', { name: 'Tipo, Escolha' })).toBeOnTheScreen();

  await fireEvent.press(screen.getByRole('button', { name: 'Tipo, Escolha' }));
  expect(screen.getByText('Nenhuma opção disponível')).toBeOnTheScreen();

  await rerender(
    <Select label="Tipo" value={null} options={[]} onValueChange={() => undefined} disabled />,
  );
  expect(screen.getByLabelText('Tipo, Escolher', { includeHiddenElements: true })).toBeDisabled();
});

it('renders Sheet footer and custom label', async () => {
  const onClose = jest.fn();
  await render(
    <Sheet
      title="Detalhes"
      accessibilityLabel="Detalhes do produto"
      visible
      onClose={onClose}
      footer={<Text>Rodapé</Text>}
    >
      <Text>Conteúdo</Text>
    </Sheet>,
  );

  expect(screen.getByLabelText('Detalhes do produto')).toBeOnTheScreen();
  expect(screen.getByText('Rodapé')).toBeOnTheScreen();
});

it('renders EmptyState icon, custom description and action', async () => {
  const onAction = jest.fn();
  await render(
    <EmptyState
      title="Vazio"
      description="Comece agora"
      icon={<View testID="icon" />}
      actionLabel="Criar"
      onAction={onAction}
    />,
  );

  expect(screen.getByTestId('icon', { includeHiddenElements: true })).toBeOnTheScreen();
  await fireEvent.press(screen.getByRole('button', { name: 'Criar' }));
  expect(onAction).toHaveBeenCalledTimes(1);
});

it('renders ProgressRing custom colors, label and clamped invalid values', async () => {
  await render(
    <ProgressRing
      progress={Number.NaN}
      size={96}
      strokeWidth={10}
      color="#123456"
      trackColor="#654321"
      accessibilityLabel="Progresso customizado"
      valueLabel="Nada"
    />,
  );

  expect(screen.getByRole('progressbar', { name: 'Progresso customizado' })).toHaveProp(
    'accessibilityValue',
    { min: 0, max: 100, now: 0 },
  );
  expect(screen.getByText('Nada', { includeHiddenElements: true })).toBeOnTheScreen();
});

it.each([
  [-1, 0],
  [0.25, 0.25],
  [2, 1],
  [Number.POSITIVE_INFINITY, 0],
  [Number.NaN, 0],
])('clamps progress %p to %p', (input, output) => {
  expect(clampProgress(input)).toBe(output);
});

it('renders every Toast severity without losing its dismiss action', async () => {
  for (const variant of ['info', 'success', 'warning', 'error'] as const) {
    const { unmount } = await render(
      <Toast title="Aviso" message="Mensagem" variant={variant} onDismiss={() => undefined} />,
    );
    expect(screen.getByRole('button', { name: 'Dispensar aviso' })).toBeOnTheScreen();
    await unmount();
  }
});
