import { fireEvent, render, screen, waitFor } from '@testing-library/react-native';

import { Onboarding } from '@/components/features/Onboarding';
import { ProfileForm } from '@/components/features/ProfileForm';
import { strings } from '@/i18n/pt-BR';
import { splitGoals } from '@/utils/form';

const mockReplace = jest.fn();
const mockSave = jest.fn().mockResolvedValue({});
const mockSetThemeMode = jest.fn();

jest.mock('expo-router', () => ({ router: { replace: (value: string) => mockReplace(value) } }));
jest.mock('@/hooks/use-profile', () => ({
  useProfile: () => ({
    save: mockSave,
    update: jest.fn(),
    profile: null,
    loading: false,
    error: null,
    refresh: jest.fn(),
  }),
}));
jest.mock('@/store/ui-store', () => ({
  useUiStore: Object.assign(
    (selector: (state: { themeMode: string; setThemeMode: typeof mockSetThemeMode }) => unknown) =>
      selector({ themeMode: 'system', setThemeMode: mockSetThemeMode }),
    { getState: () => ({ setThemeMode: mockSetThemeMode }) },
  ),
}));
it('splits comma-separated goals without empty entries', () => {
  expect(splitGoals(' melhorar textura, cuidar do cabelo,, organizar rotina ')).toEqual([
    'melhorar textura',
    'cuidar do cabelo',
    'organizar rotina',
  ]);
  expect(splitGoals('')).toEqual([]);
});

it('walks through four onboarding steps and saves a complete profile', async () => {
  await render(<Onboarding />);

  expect(screen.getAllByText(strings.onboarding.steps[0]).length).toBeGreaterThan(0);
  await fireEvent.changeText(screen.getByLabelText(strings.profile.name), 'Ana');
  await fireEvent.press(screen.getByRole('button', { name: strings.common.next }));

  expect(screen.getAllByText(strings.onboarding.steps[1]).length).toBeGreaterThan(0);
  await fireEvent.press(screen.getByRole('button', { name: strings.common.next }));
  expect(screen.getAllByText(strings.onboarding.steps[2]).length).toBeGreaterThan(0);
  await fireEvent.press(screen.getByRole('button', { name: strings.common.next }));

  expect(screen.getAllByText(strings.onboarding.steps[3]).length).toBeGreaterThan(0);
  expect(screen.getByText(strings.onboarding.healthWarning)).toBeOnTheScreen();
  await fireEvent.press(screen.getByRole('button', { name: strings.onboarding.finish }));

  await waitFor(() =>
    expect(mockSave).toHaveBeenCalledWith(
      expect.objectContaining({ name: 'Ana', onboardingDone: true }),
    ),
  );
  expect(mockSetThemeMode).toHaveBeenCalled();
  await waitFor(() => expect(mockReplace).toHaveBeenCalledWith('/hoje'));
});

it('renders an editable profile form and emits validated values', async () => {
  const onSubmit = jest.fn().mockResolvedValue(undefined);
  await render(
    <ProfileForm
      defaultValues={{
        name: 'Ana',
        skinType: 'oily',
        skinConcerns: ['acne'],
        hairType: 'wavy',
        goals: ['melhorar textura'],
        morningTime: '07:00',
        nightTime: '22:00',
        theme: 'system',
        onboardingDone: true,
      }}
      onSubmit={onSubmit}
      submitLabel={strings.profile.saveChanges}
    />,
  );

  await fireEvent.changeText(screen.getByLabelText(strings.profile.name), 'Ana Clara');
  await fireEvent.press(screen.getByRole('button', { name: strings.profile.saveChanges }));
  await waitFor(() =>
    expect(onSubmit).toHaveBeenCalledWith(
      expect.objectContaining({ name: 'Ana Clara', theme: 'system', onboardingDone: true }),
    ),
  );
});

it('shows a save error when profile submission fails', async () => {
  const onSubmit = jest.fn().mockRejectedValue(new Error('database'));
  await render(
    <ProfileForm
      defaultValues={{
        name: 'Ana',
        skinType: 'normal',
        skinConcerns: [],
        hairType: 'straight',
        goals: [],
        morningTime: '07:00',
        nightTime: '21:00',
        theme: 'system',
        onboardingDone: true,
      }}
      onSubmit={onSubmit}
      submitLabel={strings.profile.saveChanges}
    />,
  );

  await fireEvent.press(screen.getByRole('button', { name: strings.profile.saveChanges }));
  await waitFor(() => expect(screen.getByText(strings.profile.saveError)).toBeOnTheScreen());
  expect(screen.queryByText(strings.profile.saved)).not.toBeOnTheScreen();
});
