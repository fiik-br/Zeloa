import {
  fetchAvailableUpdate,
  parseAvailableUpdate,
  pickApkAsset,
  type GithubRelease,
} from '@/services/github-releases';

const release: GithubRelease = {
  tag_name: 'v0.2.0',
  name: 'Zeloa v0.2.0',
  body: 'Notas da versão',
  assets: [
    {
      name: 'Zeloa-0.2.0.apk',
      browser_download_url:
        'https://github.com/fiik-br/Zeloa/releases/download/v0.2.0/Zeloa-0.2.0.apk',
      size: 12345,
    },
  ],
};

describe('pickApkAsset', () => {
  it('finds the .apk asset case-insensitively', () => {
    expect(pickApkAsset(release.assets)?.name).toBe('Zeloa-0.2.0.apk');
    expect(
      pickApkAsset([{ name: 'Zeloa-0.2.0.APK', browser_download_url: 'u', size: 1 }])?.name,
    ).toBe('Zeloa-0.2.0.APK');
  });

  it('returns null without apk assets', () => {
    expect(pickApkAsset([])).toBeNull();
    expect(
      pickApkAsset([{ name: 'checksums.txt', browser_download_url: 'u', size: 1 }]),
    ).toBeNull();
  });
});

describe('parseAvailableUpdate', () => {
  it('returns the update when the release is newer', () => {
    const update = parseAvailableUpdate(release, '0.1.3');
    expect(update?.version).toBe('v0.2.0');
    expect(update?.apkUrl).toContain('Zeloa-0.2.0.apk');
    expect(update?.apkSize).toBe(12345);
    expect(update?.notes).toBe('Notas da versão');
  });

  it('returns null when the installed version is equal or newer', () => {
    expect(parseAvailableUpdate(release, '0.2.0')).toBeNull();
    expect(parseAvailableUpdate(release, '0.3.0')).toBeNull();
  });

  it('returns null when the release has no apk', () => {
    expect(parseAvailableUpdate({ ...release, assets: [] }, '0.1.0')).toBeNull();
  });

  it('falls back to the tag when the release has no title or notes', () => {
    const update = parseAvailableUpdate({ ...release, name: null, body: null }, '0.1.0');
    expect(update?.name).toBe('v0.2.0');
    expect(update?.notes).toBe('');
  });
});

describe('fetchAvailableUpdate', () => {
  const originalFetch = global.fetch;

  afterEach(() => {
    global.fetch = originalFetch;
    jest.restoreAllMocks();
  });

  it('fetches the latest release from the GitHub API', async () => {
    global.fetch = jest.fn().mockResolvedValue({
      ok: true,
      status: 200,
      json: async () => release,
    }) as typeof fetch;

    const update = await fetchAvailableUpdate('0.1.3');
    expect(update?.version).toBe('v0.2.0');
    expect(global.fetch).toHaveBeenCalledWith(
      'https://api.github.com/repos/fiik-br/Zeloa/releases/latest',
      expect.objectContaining({
        headers: expect.objectContaining({ Accept: expect.stringContaining('github') }),
      }),
    );
  });

  it('throws on http errors', async () => {
    global.fetch = jest
      .fn()
      .mockResolvedValue({ ok: false, status: 503, json: async () => ({}) }) as typeof fetch;
    await expect(fetchAvailableUpdate('0.1.3')).rejects.toThrow('503');
  });
});
