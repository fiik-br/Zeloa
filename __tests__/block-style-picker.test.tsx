import { fireEvent, render, screen } from '@testing-library/react-native';

import { BlockStylePicker } from '@/components/features/routines/BlockStylePicker';

it('shows every accent and icon option', async () => {
  await render(
    <BlockStylePicker
      accent="lavanda"
      icon="sparkles"
      onAccentChange={jest.fn()}
      onIconChange={jest.fn()}
    />,
  );

  expect(screen.getByTestId('accent-lavanda')).toBeOnTheScreen();
  expect(screen.getByTestId('accent-areia')).toBeOnTheScreen();
  expect(screen.getByTestId('icon-option-droplet')).toBeOnTheScreen();
  expect(screen.getByTestId('icon-option-waves')).toBeOnTheScreen();
});

it('reports the chosen accent and icon', async () => {
  const onAccentChange = jest.fn();
  const onIconChange = jest.fn();
  await render(
    <BlockStylePicker
      accent="lavanda"
      icon="sparkles"
      onAccentChange={onAccentChange}
      onIconChange={onIconChange}
    />,
  );

  await fireEvent.press(screen.getByTestId('accent-salvia'));
  await fireEvent.press(screen.getByTestId('icon-option-moon'));

  expect(onAccentChange).toHaveBeenCalledWith('salvia');
  expect(onIconChange).toHaveBeenCalledWith('moon');
});
