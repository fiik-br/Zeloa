import { fireEvent, render, screen } from '@testing-library/react-native';
import { Text } from 'react-native';

import { Button } from '@/components/ui/Button';
import { Card } from '@/components/ui/Card';
import { Checkbox } from '@/components/ui/Checkbox';
import { Chip } from '@/components/ui/Chip';
import { EmptyState } from '@/components/ui/EmptyState';
import { Header } from '@/components/ui/Header';
import { Input } from '@/components/ui/Input';
import { ProgressRing } from '@/components/ui/ProgressRing';
import { Select } from '@/components/ui/Select';
import { Sheet } from '@/components/ui/Sheet';
import { Toast } from '@/components/ui/Toast';

describe('Zeloa design system', () => {
  it('renders Button and reports presses', async () => {
    const onPress = jest.fn();
    await render(<Button label="Concluir" onPress={onPress} />);

    expect(screen.getByRole('button', { name: 'Concluir' })).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Concluir' }));
    expect(onPress).toHaveBeenCalledTimes(1);
  });

  it('renders Card children', async () => {
    await render(
      <Card>
        <Text>Conteúdo suave</Text>
      </Card>,
    );

    expect(screen.getByText('Conteúdo suave')).toBeOnTheScreen();
  });

  it('renders a labelled Checkbox with checked state', async () => {
    const onValueChange = jest.fn();
    await render(<Checkbox label="Não espremer espinhas" value onValueChange={onValueChange} />);

    expect(screen.getByRole('checkbox', { name: 'Não espremer espinhas' })).toBeChecked();
    await fireEvent.press(screen.getByRole('checkbox', { name: 'Não espremer espinhas' }));
    expect(onValueChange).toHaveBeenCalledWith(false);
  });

  it('renders Chip with selected state', async () => {
    await render(<Chip label="Pele oleosa" selected onPress={jest.fn()} />);

    expect(screen.getByRole('button', { name: 'Pele oleosa' })).toBeSelected();
  });

  it('renders Input with label and reports text changes', async () => {
    const onChangeText = jest.fn();
    await render(<Input label="Nome" value="Ana" onChangeText={onChangeText} />);

    await fireEvent.changeText(screen.getByLabelText('Nome'), 'Ana Clara');
    expect(onChangeText).toHaveBeenCalledWith('Ana Clara');
  });

  it('renders Select and returns the chosen value', async () => {
    const onValueChange = jest.fn();
    await render(
      <Select
        label="Tipo de pele"
        value="mixed"
        onValueChange={onValueChange}
        options={[
          { value: 'oily', label: 'Oleosa' },
          { value: 'mixed', label: 'Mista' },
          { value: 'dry', label: 'Seca' },
        ]}
      />,
    );

    expect(screen.getByRole('button', { name: 'Tipo de pele, Mista' })).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Tipo de pele, Mista' }));
    await fireEvent.press(screen.getByRole('button', { name: 'Oleosa' }));
    expect(onValueChange).toHaveBeenCalledWith('oily');
  });

  it('renders Sheet content and closes through its close button', async () => {
    const onClose = jest.fn();
    await render(
      <Sheet title="Detalhes" visible onClose={onClose}>
        <Text>Conteúdo da folha</Text>
      </Sheet>,
    );

    expect(screen.getByLabelText('Detalhes')).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Fechar' }));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it('renders EmptyState', async () => {
    await render(
      <EmptyState title="Nada por aqui" description="Você pode começar quando quiser." />,
    );

    expect(screen.getByText('Nada por aqui')).toBeOnTheScreen();
    expect(screen.getByText('Você pode começar quando quiser.')).toBeOnTheScreen();
  });

  it('renders ProgressRing clamped progress', async () => {
    await render(<ProgressRing progress={1.4} accessibilityLabel="Progresso do dia" />);

    expect(screen.getByRole('progressbar', { name: 'Progresso do dia' })).toHaveProp(
      'accessibilityValue',
      { min: 0, max: 100, now: 100 },
    );
  });

  it('renders Header', async () => {
    await render(<Header title="Hoje" subtitle="Cuidado sem pressa" />);

    expect(screen.getByRole('header', { name: 'Hoje' })).toBeOnTheScreen();
    expect(screen.getByText('Cuidado sem pressa')).toBeOnTheScreen();
  });

  it('renders Toast and dismisses it', async () => {
    const onDismiss = jest.fn();
    await render(
      <Toast title="Pronto" message="Passo concluído." variant="success" onDismiss={onDismiss} />,
    );

    expect(screen.getByRole('alert', { name: 'Pronto. Passo concluído.' })).toBeOnTheScreen();
    await fireEvent.press(screen.getByRole('button', { name: 'Dispensar aviso' }));
    expect(onDismiss).toHaveBeenCalledTimes(1);
  });
});
