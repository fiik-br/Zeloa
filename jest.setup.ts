import type { SQLiteDatabase } from 'expo-sqlite';

// Instância estável: os hooks memoizam `drizzle(sqlite)` na identidade deste
// valor. Um objeto novo por render recria o repositório e refaz o efeito de
// carregamento em laço infinito.
const mockSqlite = {} as unknown as SQLiteDatabase;

jest.mock('expo-sqlite', () => {
  const React = jest.requireActual<typeof import('react')>('react');

  return {
    useSQLiteContext: () => mockSqlite,
    SQLiteProvider: ({ children }: { children: React.ReactNode }) =>
      React.createElement(React.Fragment, null, children),
  };
});

// Serviço nativo de download/instalação do APK: testes controlam via jest.mock próprio.
jest.mock('@/services/apk-installer', () => ({
  downloadApk: jest.fn().mockResolvedValue({ uri: 'file:///cache/zeloa-update.apk' }),
  installApk: jest.fn().mockResolvedValue(undefined),
  openInstallPermissionSettings: jest.fn().mockResolvedValue(undefined),
}));

jest.mock('react-native-reanimated', () => {
  const { View } = jest.requireActual<typeof import('react-native')>('react-native');

  return {
    __esModule: true,
    default: { View },
    ZoomIn: { duration: () => ({}) },
  };
});
