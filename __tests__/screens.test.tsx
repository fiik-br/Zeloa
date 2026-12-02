import { renderRouter, screen } from 'expo-router/testing-library';

import { strings } from '@/i18n/pt-BR';

const mockProfile = {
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

jest.mock('@/hooks/use-profile', () => ({
  useProfile: () => ({
    profile: mockProfile,
    loading: false,
    error: null,
    refresh: jest.fn(),
    save: jest.fn(),
    update: jest.fn(),
  }),
}));

const routes = [
  ['hoje', strings.tabs.hoje],
  ['rotinas', strings.tabs.rotinas],
  ['produtos', strings.tabs.produtos],
  ['progresso', strings.tabs.progresso],
  ['perfil', strings.tabs.perfil],
] as const;

it.each(routes)('renders the real /%s route with the complete app layout', async (route, title) => {
  await renderRouter('./src/app', { initialUrl: `/${route}` });

  expect(screen.getAllByText(title).length).toBeGreaterThan(0);
  if (route === 'perfil') {
    expect(screen.getByText(strings.profile.title)).toBeOnTheScreen();
  } else {
    expect(screen.getByText(strings.common.comingSoon)).toBeOnTheScreen();
  }
});
