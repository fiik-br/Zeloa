import { isNewerVersion } from '@/utils/version';

export const GITHUB_OWNER = 'fiik-br';
export const GITHUB_REPO = 'Zeloa';
export const LATEST_RELEASE_URL = `https://api.github.com/repos/${GITHUB_OWNER}/${GITHUB_REPO}/releases/latest`;

export interface GithubReleaseAsset {
  name: string;
  browser_download_url: string;
  size: number;
  content_type?: string;
}

export interface GithubRelease {
  tag_name: string;
  name: string | null;
  body: string | null;
  assets: GithubReleaseAsset[];
}

export interface AvailableUpdate {
  /** Tag da release, ex.: `v0.2.0`. */
  version: string;
  /** Título da release no GitHub. */
  name: string;
  /** Notas da release (markdown bruto). */
  notes: string;
  apkUrl: string;
  apkSize: number;
}

/** Escolhe o asset APK da release (`Zeloa-<versão>.apk`). */
export function pickApkAsset(assets: readonly GithubReleaseAsset[]): GithubReleaseAsset | null {
  return (
    assets.find(
      (asset) => asset.name.toLowerCase().endsWith('.apk') && asset.browser_download_url.length > 0,
    ) ?? null
  );
}

/**
 * Converte a resposta da API na atualização disponível, ou `null` quando a
 * release não é mais nova que a versão instalada (ou não tem APK).
 */
export function parseAvailableUpdate(
  release: GithubRelease,
  currentVersion: string,
): AvailableUpdate | null {
  if (!isNewerVersion(release.tag_name, currentVersion)) return null;
  const asset = pickApkAsset(release.assets ?? []);
  if (!asset) return null;
  return {
    version: release.tag_name,
    name: release.name?.trim() ? release.name : release.tag_name,
    notes: release.body?.trim() ?? '',
    apkUrl: asset.browser_download_url,
    apkSize: asset.size,
  };
}

/** Busca a release mais recente e indica se há atualização para `currentVersion`. */
export async function fetchAvailableUpdate(
  currentVersion: string,
): Promise<AvailableUpdate | null> {
  const response = await fetch(LATEST_RELEASE_URL, {
    headers: { Accept: 'application/vnd.github+json' },
  });
  if (!response.ok) {
    throw new Error(`GitHub releases request failed with ${response.status}`);
  }
  const release = (await response.json()) as GithubRelease;
  return parseAvailableUpdate(release, currentVersion);
}
