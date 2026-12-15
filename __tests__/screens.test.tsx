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

// A checagem automática de atualizações roda no layout raiz — sem rede nos testes.
jest.mock('@/services/github-releases', () => ({
  fetchAvailableUpdate: jest.fn().mockResolvedValue(null),
}));

const mockProgress = {
  loading: false,
  error: null,
  period: 30 as const,
  days: Array.from({ length: 30 }, (_, index) => ({
    dateKey: `2026-12-${String(index + 1).padStart(2, '0')}`,
    scheduled: 1,
    done: index === 0 ? 1 : 0,
    rate: index === 0 ? 1 : 0,
    active: index === 0,
    complete: index === 0,
  })),
  summary: { avgRate: 1, activeDays: 1, completeDays: 1, totalDone: 1, totalScheduled: 30 },
  byType: { routine: 1, habit: 0, task: 0 },
  streak: { current: 1, best: 3 },
  reload: jest.fn(),
};
jest.mock('@/hooks/use-progress', () => ({ useProgress: () => mockProgress }));

const mockProducts = {
  products: [],
  loading: false,
  error: null,
  reload: jest.fn(),
  createProduct: jest.fn(),
  updateProduct: jest.fn(),
  setArchived: jest.fn(),
  deleteProduct: jest.fn(),
};
jest.mock('@/hooks/use-products', () => ({ useProducts: () => mockProducts }));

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
  } else if (route === 'progresso') {
    expect(screen.getByText(strings.progresso.consistency)).toBeOnTheScreen();
  } else if (route === 'produtos') {
    expect(screen.getByText(strings.produtos.empty)).toBeOnTheScreen();
  } else {
    expect(screen.getByText(strings.common.comingSoon)).toBeOnTheScreen();
  }
});
