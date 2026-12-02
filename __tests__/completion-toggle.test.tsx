import { fireEvent, render, screen } from '@testing-library/react-native';

import { CompletionToggle } from '@/components/features/today/CompletionToggle';
import { strings } from '@/i18n/pt-BR';

it('CompletionToggle toggles and supports disabled', async () => {
  const onToggle = jest.fn();
  await render(<CompletionToggle label="X" done={false} onToggle={onToggle} />);
  await fireEvent.press(screen.getByRole('checkbox', { name: 'X' }));
  expect(onToggle).toHaveBeenCalledWith(true);
  expect(screen.getByA11yHint(strings.common.notSelected)).toBeOnTheScreen();
});

it('CompletionToggle done + disabled', async () => {
  await render(<CompletionToggle label="X" done onToggle={jest.fn()} disabled />);
  expect(screen.getByA11yHint(strings.common.selected)).toBeOnTheScreen();
});
