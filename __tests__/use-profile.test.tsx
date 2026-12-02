import { act, renderHook, waitFor } from '@testing-library/react-native';

import { useProfile } from '@/hooks/use-profile';
import type { UserProfile } from '@/db/repositories/profile-repository';

const mockGet = jest.fn();
const mockSave = jest.fn();
const mockUpdate = jest.fn();

jest.mock('drizzle-orm/expo-sqlite', () => ({ drizzle: () => ({}) }));
jest.mock('@/db/repositories/profile-repository', () => ({
  createProfileRepository: () => ({ get: mockGet, upsert: mockSave, update: mockUpdate }),
}));

const profile = {
  id: 'local-user',
  name: 'Ana',
  skinType: 'normal',
  skinConcerns: [],
  hairType: 'straight',
  goals: [],
  morningTime: '07:00',
  nightTime: '21:00',
  theme: 'system',
  onboardingDone: true,
  createdAt: '2024-01-01T00:00:00.000Z',
};

beforeEach(() => {
  mockGet.mockReset().mockResolvedValue(profile);
  mockSave.mockReset().mockResolvedValue({ ...profile, name: 'Ana Clara' });
  mockUpdate.mockReset().mockResolvedValue({ ...profile, theme: 'dark' });
});

it('loads, refreshes, saves and updates the local profile', async () => {
  const { result } = await renderHook(() => useProfile());
  await waitFor(() => expect(result.current.loading).toBe(false));
  expect(result.current.profile).toEqual(profile);

  await act(async () => {
    await result.current.refresh();
  });
  await act(async () => {
    await result.current.save({ name: 'Ana Clara' });
  });
  expect(mockSave).toHaveBeenCalledWith({ name: 'Ana Clara' });

  let updatedProfile!: UserProfile;
  await act(async () => {
    updatedProfile = await result.current.update({ theme: 'dark' });
  });
  expect(mockUpdate).toHaveBeenCalledWith({ theme: 'dark' });
  expect(updatedProfile).toMatchObject({ theme: 'dark' });
});

it('does not update state after unmounting', async () => {
  let resolveProfile!: (value: typeof profile) => void;
  mockGet.mockReturnValue(
    new Promise<typeof profile>((resolve) => {
      resolveProfile = resolve;
    }),
  );
  const { unmount } = await renderHook(() => useProfile());
  await unmount();
  await act(async () => {
    resolveProfile(profile);
  });
});

it('exposes a localized error when profile loading fails', async () => {
  mockGet.mockRejectedValue(new Error('database unavailable'));
  const { result } = await renderHook(() => useProfile());
  await waitFor(() => expect(result.current.loading).toBe(false));
  expect(result.current.error).toBe('Não foi possível carregar seu perfil.');
});
