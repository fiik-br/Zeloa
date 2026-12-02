import { fireEvent, render, screen } from '@testing-library/react-native';

import PerfilScreen from '@/app/(tabs)/perfil';
import { strings } from '@/i18n/pt-BR';

const mockUseProfile = jest.fn();
jest.mock('@/hooks/use-profile', () => ({ useProfile: () => mockUseProfile() }));

async function renderScreen() {
  await render(<PerfilScreen />);
}

it('shows profile loading state', async () => {
  mockUseProfile.mockReturnValue({
    loading: true,
    profile: null,
    error: null,
    refresh: jest.fn(),
    update: jest.fn(),
  });
  await renderScreen();
  expect(screen.getByText(strings.profile.loading)).toBeOnTheScreen();
});

it('shows profile error and offers retry', async () => {
  const refresh = jest.fn();
  mockUseProfile.mockReturnValue({
    loading: false,
    profile: null,
    error: strings.profile.loadError,
    refresh,
    update: jest.fn(),
  });
  await renderScreen();
  expect(screen.getByText(strings.profile.loadError)).toBeOnTheScreen();
  expect(screen.getByRole('button', { name: strings.profile.retry })).toBeOnTheScreen();
  await fireEvent.press(screen.getByRole('button', { name: strings.profile.retry }));
  expect(refresh).toHaveBeenCalled();
});
