jest.mock('expo-sqlite', () => {
  const React = jest.requireActual<typeof import('react')>('react');
  // Instância estável: hooks memoizam o banco a partir do contexto.
  const sqlite = {};

  return {
    useSQLiteContext: () => sqlite,
    SQLiteProvider: ({ children }: { children: React.ReactNode }) =>
      React.createElement(React.Fragment, null, children),
  };
});

jest.mock('react-native-reanimated', () => {
  const { View } = jest.requireActual<typeof import('react-native')>('react-native');

  return {
    __esModule: true,
    default: { View },
    ZoomIn: { duration: () => ({}) },
  };
});

jest.mock('expo-font', () => ({
  ...jest.requireActual('expo-font'),
  // Sem fontes reais a tela raiz ficaria aguardando o carregamento antes de renderizar.
  useFonts: () => [true, null],
}));
