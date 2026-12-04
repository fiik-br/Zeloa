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

const mockRoutines = {
  routines: [],
  loading: false,
  error: null,
  reload: jest.fn(),
  createRoutine: jest.fn(),
  updateRoutine: jest.fn(),
  replaceSteps: jest.fn(),
  deleteRoutine: jest.fn(),
  listSteps: jest.fn(),
  getRoutine: jest.fn(),
};
jest.mock('@/hooks/use-routines', () => ({ useRoutines: () => mockRoutines }));

jest.mock('@/hooks/use-routine-progress', () => ({
  useRoutineProgress: () => ({
    progress: {},
    loading: false,
    error: null,
    reload: jest.fn(),
  }),
}));

const mockToday = {
  date: '2026-12-02',
  items: [],
  loading: false,
  error: null,
  reload: jest.fn(),
  toggle: jest.fn(),
};
jest.mock('@/hooks/use-today', () => ({ useToday: () => mockToday }));

const mockTasks = {
  tasks: [],
  habits: [],
  loading: false,
  error: null,
  reload: jest.fn(),
  createTask: jest.fn(),
  updateTask: jest.fn(),
  setActive: jest.fn(),
  deleteTask: jest.fn(),
};
jest.mock('@/hooks/use-tasks', () => ({ useTasks: () => mockTasks }));

const routes = [
  ['hoje', strings.tabs.hoje],
  ['rotinas', strings.tabs.rotinas],
  ['produtos', strings.tabs.produtos],
  ['progresso', strings.tabs.progresso],
  ['perfil', strings.tabs.perfil],
] as const;

it.each(routes)('renders the real /%s route with the complete app layout', async (route, title) => {
  await renderRouter('./src/app', { initialUrl: `/${route}` });

  expect((await screen.findAllByText(title)).length).toBeGreaterThan(0);
  if (route === 'perfil') {
    expect(screen.getByText(strings.profile.title)).toBeOnTheScreen();
  } else if (route === 'hoje') {
    expect(screen.getByText(strings.hoje.empty)).toBeOnTheScreen();
  } else if (route === 'rotinas') {
    expect(screen.getByRole('header', { name: strings.rotinas.myRoutines })).toBeOnTheScreen();
  } else {
    expect(screen.getByText(strings.common.comingSoon)).toBeOnTheScreen();
  }
});
