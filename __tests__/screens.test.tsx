import { renderRouter, screen } from 'expo-router/testing-library';

import { strings } from '@/i18n/pt-BR';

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
  expect(screen.getByText(strings.common.comingSoon)).toBeOnTheScreen();
});
