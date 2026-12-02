import { fireEvent, render, screen } from '@testing-library/react-native';
import { Text } from 'react-native';

import { Chip } from '@/components/ui/Chip';
import { Header } from '@/components/ui/Header';
import { Input } from '@/components/ui/Input';

it('announces an inert chip as non-interactive text', async () => {
  await render(<Chip label="Dica do dia" />);

  expect(screen.getByRole('text', { name: 'Dica do dia' })).toBeDisabled();
});

it('merges Input accessibility state and preserves custom props and handlers', async () => {
  const onFocus = jest.fn();
  const onBlur = jest.fn();
  await render(
    <Input
      label="Nome"
      value="Ana"
      accessibilityState={{ busy: true }}
      selectionColor="#123456"
      onFocus={onFocus}
      onBlur={onBlur}
    />,
  );

  const input = screen.getByLabelText('Nome');
  expect(input).toHaveProp('accessibilityState', { busy: true, disabled: false });
  expect(input).toHaveProp('selectionColor', '#123456');

  await fireEvent(input, 'focus');
  await fireEvent(input, 'blur');
  expect(onFocus).toHaveBeenCalledTimes(1);
  expect(onBlur).toHaveBeenCalledTimes(1);
});

it('keeps header and action semantics when Header has left or right actions', async () => {
  await render(
    <Header
      title="Hoje"
      accessibilityLabel="Resumo de hoje"
      left={
        <Text accessibilityRole="button" accessibilityLabel="Abrir menu">
          Menu
        </Text>
      }
    />,
  );

  expect(screen.getByRole('header', { name: 'Resumo de hoje' })).toBeOnTheScreen();
  expect(screen.getByRole('button', { name: 'Abrir menu' })).toBeOnTheScreen();
});
