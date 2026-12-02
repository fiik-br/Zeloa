import { renderRouter, screen } from 'expo-router/testing-library';

import { strings } from '@/i18n/pt-BR';

jest.mock('@/hooks/use-profile', () => ({
  useProfile: () => ({
    profile: null,
    loading: false,
    error: null,
    refresh: jest.fn(),
    save: jest.fn(),
    update: jest.fn(),
  }),
}));

it('routes a new local user to onboarding', async () => {
  await renderRouter('./src/app', { initialUrl: '/hoje' });
  expect((await screen.findAllByText(strings.onboarding.title)).length).toBeGreaterThan(0);
});
