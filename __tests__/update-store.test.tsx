import { act } from '@testing-library/react-native';

import { downloadApk, installApk } from '@/services/apk-installer';
import { fetchAvailableUpdate } from '@/services/github-releases';
import { useUpdateStore } from '@/store/update-store';

jest.mock('@/services/github-releases', () => ({
  fetchAvailableUpdate: jest.fn(),
}));
jest.mock('@/services/apk-installer', () => ({
  downloadApk: jest.fn(),
  installApk: jest.fn(),
  openInstallPermissionSettings: jest.fn().mockResolvedValue(undefined),
}));

const mockFetch = fetchAvailableUpdate as jest.Mock;
const mockDownload = downloadApk as jest.Mock;
const mockInstall = installApk as jest.Mock;

const release = {
  version: 'v9.9.9',
  name: 'Zeloa v9.9.9',
  notes: 'Notas',
  apkUrl: 'https://example.com/Zeloa-9.9.9.apk',
  apkSize: 1000,
};

function resetStore() {
  useUpdateStore.setState({
    status: 'idle',
    release: null,
    progress: 0,
    error: null,
    installFailed: false,
    dismissedVersion: null,
  });
  mockFetch.mockReset();
  mockDownload.mockReset();
  mockInstall.mockReset();
}

beforeEach(resetStore);

it('marks up to date when there is no newer release', async () => {
  mockFetch.mockResolvedValue(null);
  await act(async () => {
    await useUpdateStore.getState().check();
  });
  expect(useUpdateStore.getState().status).toBe('upToDate');
});

it('exposes the available release', async () => {
  mockFetch.mockResolvedValue(release);
  await act(async () => {
    await useUpdateStore.getState().check();
  });
  const state = useUpdateStore.getState();
  expect(state.status).toBe('available');
  expect(state.release?.version).toBe('v9.9.9');
});

it('records fetch errors', async () => {
  mockFetch.mockRejectedValue(new Error('offline'));
  await act(async () => {
    await useUpdateStore.getState().check();
  });
  const state = useUpdateStore.getState();
  expect(state.status).toBe('error');
  expect(state.error).toBeTruthy();
});

it('downloads with progress and opens the installer', async () => {
  mockDownload.mockImplementation(async (_url: string, onProgress: (p: number) => void) => {
    onProgress(0.5);
    return { uri: 'file:///cache/zeloa-update.apk' };
  });
  mockInstall.mockResolvedValue(undefined);
  useUpdateStore.setState({ status: 'available', release });

  await act(async () => {
    await useUpdateStore.getState().downloadAndInstall();
  });

  expect(mockDownload).toHaveBeenCalledWith(release.apkUrl, expect.any(Function));
  expect(mockInstall).toHaveBeenCalledTimes(1);
  expect(useUpdateStore.getState().status).toBe('available');
  expect(useUpdateStore.getState().progress).toBe(1);
  expect(useUpdateStore.getState().installFailed).toBe(false);
});

it('flags install failures separately from download failures', async () => {
  mockDownload.mockResolvedValue({ uri: 'file:///cache/zeloa-update.apk' });
  mockInstall.mockRejectedValue(new Error('no permission'));
  useUpdateStore.setState({ status: 'available', release });

  await act(async () => {
    await useUpdateStore.getState().downloadAndInstall();
  });

  const state = useUpdateStore.getState();
  expect(state.status).toBe('available');
  expect(state.installFailed).toBe(true);
  expect(state.error).toBeTruthy();
});

it('flags download failures without the install hint', async () => {
  mockDownload.mockRejectedValue(new Error('network'));
  useUpdateStore.setState({ status: 'available', release });

  await act(async () => {
    await useUpdateStore.getState().downloadAndInstall();
  });

  const state = useUpdateStore.getState();
  expect(state.installFailed).toBe(false);
  expect(state.error).toBeTruthy();
});

it('does nothing without a release', async () => {
  await act(async () => {
    await useUpdateStore.getState().downloadAndInstall();
  });
  expect(mockDownload).not.toHaveBeenCalled();
});

it('dismisses the current version', async () => {
  useUpdateStore.setState({ status: 'available', release });
  act(() => {
    useUpdateStore.getState().dismiss();
  });
  expect(useUpdateStore.getState().dismissedVersion).toBe('v9.9.9');
});
