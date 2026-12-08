import { fireEvent, render, screen } from '@testing-library/react-native';

import { UpdateBanner } from '@/components/features/app-update/UpdateBanner';
import { UpdateCard } from '@/components/features/app-update/UpdateCard';
import { downloadApk } from '@/services/apk-installer';
import { fetchAvailableUpdate } from '@/services/github-releases';
import { strings } from '@/i18n/pt-BR';
import { useUpdateStore } from '@/store/update-store';

jest.mock('@/services/github-releases', () => ({
  fetchAvailableUpdate: jest.fn().mockResolvedValue({
    version: 'v9.9.9',
    name: 'Zeloa v9.9.9',
    notes: '',
    apkUrl: 'https://example.com/Zeloa-9.9.9.apk',
    apkSize: 1000,
  }),
}));

const mockFetch = fetchAvailableUpdate as jest.Mock;
const mockDownload = downloadApk as jest.Mock;

beforeEach(() => {
  useUpdateStore.setState({
    status: 'idle',
    release: null,
    progress: 0,
    error: null,
    installFailed: false,
    dismissedVersion: null,
  });
  jest.clearAllMocks();
  mockDownload.mockResolvedValue({ uri: 'file:///cache/zeloa-update.apk' });
});

it('checks for updates from the card', async () => {
  await render(<UpdateCard />);
  await fireEvent.press(screen.getByTestId('update-check-button'));
  expect(mockFetch).toHaveBeenCalled();
  expect(await screen.findByTestId('update-download-button')).toBeOnTheScreen();
});

it('downloads from the card when an update is available', async () => {
  useUpdateStore.setState({
    status: 'available',
    release: {
      version: 'v9.9.9',
      name: 'Zeloa v9.9.9',
      notes: '',
      apkUrl: 'https://example.com/Zeloa-9.9.9.apk',
      apkSize: 1000,
    },
  });
  await render(<UpdateCard />);
  await fireEvent.press(screen.getByTestId('update-download-button'));
  expect(mockDownload).toHaveBeenCalled();
});

it('banner shows the new version and can be dismissed', async () => {
  useUpdateStore.setState({
    status: 'available',
    release: {
      version: 'v9.9.9',
      name: 'Zeloa v9.9.9',
      notes: '',
      apkUrl: 'https://example.com/Zeloa-9.9.9.apk',
      apkSize: 1000,
    },
  });
  await render(<UpdateBanner />);
  expect(screen.getByTestId('update-banner-action')).toBeOnTheScreen();
  expect(screen.getByText('v9.9.9')).toBeOnTheScreen();

  await fireEvent.press(screen.getByTestId('update-banner-dismiss'));
  expect(useUpdateStore.getState().dismissedVersion).toBe('v9.9.9');
});

it('banner stays hidden when dismissed or up to date', async () => {
  useUpdateStore.setState({ status: 'upToDate', release: null });
  const { rerender } = await render(<UpdateBanner />);
  expect(screen.queryByTestId('update-banner-action')).toBeNull();
  expect(strings.atualizacoes.title).toBe('Atualizações');
  rerender(<UpdateBanner />);
});
