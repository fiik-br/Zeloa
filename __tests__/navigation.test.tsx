import { renderRouter, screen } from 'expo-router/testing-library';
import { View } from 'react-native';

import TabLayout from '@/app/(tabs)/_layout';

const EmptyScreen = () => <View />;

it('shows the five Zeloa tabs', async () => {
  await renderRouter(
    {
      '(tabs)/_layout': TabLayout,
      '(tabs)/hoje': EmptyScreen,
      '(tabs)/rotinas': EmptyScreen,
      '(tabs)/produtos': EmptyScreen,
      '(tabs)/progresso': EmptyScreen,
      '(tabs)/perfil': EmptyScreen,
    },
    { initialUrl: '/hoje' },
  );

  for (const title of ['Hoje', 'Rotinas', 'Produtos', 'Progresso', 'Perfil']) {
    expect(screen.getByLabelText(title)).toBeOnTheScreen();
  }
});
