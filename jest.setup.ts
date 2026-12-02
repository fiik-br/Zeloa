jest.mock('expo-sqlite', () => {
  const React = jest.requireActual<typeof import('react')>('react');

  return {
    useSQLiteContext: () => ({}),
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
