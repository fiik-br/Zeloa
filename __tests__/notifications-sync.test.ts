import type { Database } from '@/db/database';
import type { Product } from '@/db/repositories/product-repository';
import type { Routine } from '@/db/repositories/routine-repository';
import type { Task } from '@/db/repositories/task-repository';

const mockSchedule = jest.fn();
const mockCancel = jest.fn();
const mockSetHandler = jest.fn();
const mockSetChannel = jest.fn();
const mockGetPermissions = jest.fn();
const mockRequestPermissions = jest.fn();
const mockGetAll = jest.fn();

jest.mock('expo-notifications', () => ({
  setNotificationHandler: mockSetHandler,
  setNotificationChannelAsync: mockSetChannel,
  getPermissionsAsync: mockGetPermissions,
  requestPermissionsAsync: mockRequestPermissions,
  getAllScheduledNotificationsAsync: mockGetAll,
  scheduleNotificationAsync: mockSchedule,
  cancelScheduledNotificationAsync: mockCancel,
  AndroidImportance: { DEFAULT: 3 },
  SchedulableTriggerInputTypes: { DATE: 'date' },
}));

const mockRoutineList = jest.fn();
const mockTaskList = jest.fn();
const mockProductList = jest.fn();
const mockNotifList = jest.fn();
const mockNotifUpsert = jest.fn();
const mockNotifDeleteBySource = jest.fn();

jest.mock('@/db/repositories/routine-repository', () => ({
  createRoutineRepository: () => ({ list: mockRoutineList }),
}));
jest.mock('@/db/repositories/task-repository', () => ({
  createTaskRepository: () => ({ list: mockTaskList }),
}));
jest.mock('@/db/repositories/product-repository', () => ({
  createProductRepository: () => ({ list: mockProductList }),
}));
jest.mock('@/db/repositories/notification-repository', () => ({
  createNotificationRepository: () => ({
    list: mockNotifList,
    upsert: mockNotifUpsert,
    deleteBySource: mockNotifDeleteBySource,
  }),
}));

const routine: Routine = {
  id: 'r1',
  name: 'Pele da manhã',
  kind: 'skin',
  period: 'morning',
  daysOfWeek: [1, 2, 3],
  reminderTime: '07:00',
  accent: 'lavanda',
  icon: 'sparkles',
  active: true,
};

const task: Task = {
  id: 't1',
  title: 'Beber água',
  description: '',
  category: 'habit',
  recurrenceType: 'daily',
  recurrenceConfig: {},
  timeOfDay: 'any',
  reminderTime: '09:00',
  active: true,
  isPreset: false,
  createdAt: new Date().toISOString(),
};

const product: Product = {
  id: 'p1',
  name: 'Sérum',
  brand: '',
  category: 'serum',
  activeIngredients: [],
  openedAt: null,
  paoMonths: null,
  expiresAt: null,
  notes: '',
  photoUri: null,
  archived: false,
  createdAt: new Date().toISOString(),
};

const db = {} as Database;

beforeEach(() => {
  jest.resetModules();
  mockSchedule.mockReset().mockResolvedValue('expo-id-1');
  mockCancel.mockReset().mockResolvedValue(undefined);
  mockSetHandler.mockReset();
  mockSetChannel.mockReset().mockResolvedValue(null);
  mockGetPermissions.mockReset().mockResolvedValue({ granted: true });
  mockRequestPermissions.mockReset().mockResolvedValue({ granted: true });
  mockGetAll.mockReset().mockResolvedValue([]);
  mockRoutineList.mockReset().mockResolvedValue([routine]);
  mockTaskList.mockReset().mockResolvedValue([task]);
  mockProductList.mockReset().mockResolvedValue([product]);
  mockNotifList.mockReset().mockResolvedValue([]);
  mockNotifUpsert.mockReset().mockResolvedValue(undefined);
  mockNotifDeleteBySource.mockReset().mockResolvedValue(undefined);
});

// eslint-disable-next-line @typescript-eslint/no-require-imports -- recarrega o módulo por teste
const loadSync = () =>
  require('@/services/notifications/sync') as typeof import('@/services/notifications/sync');

it('collects candidates from routines and tasks with reminder times', async () => {
  const { collectCandidates } = await loadSync();
  const candidates = await collectCandidates(db);
  expect(candidates.map((c) => c.sourceKey)).toEqual(
    expect.arrayContaining(['routine:r1', 'habit:t1']),
  );
  expect(candidates.find((c) => c.sourceKey === 'routine:r1')?.weekdays).toEqual([1, 2, 3]);
});

it('syncs by scheduling and upserting map rows', async () => {
  const { syncReminders } = await loadSync();
  await syncReminders(db);
  expect(mockSchedule).toHaveBeenCalledTimes(2);
  expect(mockNotifUpsert).toHaveBeenCalledTimes(2);
  expect(mockNotifUpsert).toHaveBeenCalledWith(
    expect.objectContaining({ id: 'routine:r1', sourceType: 'routine', sourceId: 'r1' }),
  );
});

it('cancels and removes stale reminders', async () => {
  mockNotifList.mockResolvedValue([
    { id: 'routine:gone', sourceType: 'routine', sourceId: 'gone', expoNotificationId: 'expo-old' },
  ]);
  const { syncReminders } = await loadSync();
  await syncReminders(db);
  expect(mockCancel).toHaveBeenCalledWith('expo-old');
  expect(mockNotifDeleteBySource).toHaveBeenCalledWith('routine', 'gone');
});

it('schedules nothing without permission and clears the map', async () => {
  mockGetPermissions.mockResolvedValue({ granted: false });
  mockNotifList.mockResolvedValue([
    { id: 'routine:r1', sourceType: 'routine', sourceId: 'r1', expoNotificationId: 'expo-1' },
  ]);
  const { syncReminders } = await loadSync();
  await syncReminders(db);
  expect(mockSchedule).not.toHaveBeenCalled();
  expect(mockNotifDeleteBySource).toHaveBeenCalledWith('routine', 'r1');
});

it('enable asks permission then syncs; disable cancels everything', async () => {
  mockGetPermissions.mockResolvedValue({ granted: false });
  mockRequestPermissions.mockImplementation(async () => {
    mockGetPermissions.mockResolvedValue({ granted: true });
    return { granted: true };
  });
  const { enableReminders, disableReminders } = await loadSync();
  const granted = await enableReminders(db);
  expect(granted).toBe(true);
  expect(mockRequestPermissions).toHaveBeenCalled();
  expect(mockSchedule).toHaveBeenCalled();

  jest.clearAllMocks();
  mockNotifList.mockResolvedValue([
    { id: 'routine:r1', sourceType: 'routine', sourceId: 'r1', expoNotificationId: 'expo-1' },
  ]);
  await disableReminders(db);
  expect(mockCancel).toHaveBeenCalledWith('expo-1');
  expect(mockNotifDeleteBySource).toHaveBeenCalledWith('routine', 'r1');
});

it('configureNotificationHandler is idempotent', async () => {
  // eslint-disable-next-line @typescript-eslint/no-require-imports -- recarrega o módulo por teste
  const service = require('@/services/notifications') as typeof import('@/services/notifications');
  service.configureNotificationHandler();
  service.configureNotificationHandler();
  expect(mockSetHandler).toHaveBeenCalledTimes(1);
  const handler = mockSetHandler.mock.calls[0][0];
  await expect(handler.handleNotification()).resolves.toMatchObject({
    shouldShowAlert: true,
    shouldShowBanner: true,
  });
});
