import Constants from 'expo-constants';
import { create } from 'zustand';

import { downloadApk, installApk, openInstallPermissionSettings } from '@/services/apk-installer';
import { fetchAvailableUpdate, type AvailableUpdate } from '@/services/github-releases';
import { strings } from '@/i18n/pt-BR';

export type UpdateStatus =
  'idle' | 'checking' | 'upToDate' | 'available' | 'downloading' | 'installing' | 'error';

interface UpdateState {
  status: UpdateStatus;
  release: AvailableUpdate | null;
  /** Versão instalada (de `app.json`), ex.: `0.1.3`. */
  currentVersion: string;
  /** Progresso do download 0..1. */
  progress: number;
  error: string | null;
  /** `true` quando a instalação falhou (provável falta de permissão). */
  installFailed: boolean;
  /** Versão dispensada nesta sessão (banner some até a próxima abertura). */
  dismissedVersion: string | null;
  check: () => Promise<void>;
  downloadAndInstall: () => Promise<void>;
  openSettings: () => Promise<void>;
  dismiss: () => void;
  resetAfterInstallAttempt: () => void;
}

export function getCurrentVersion(): string {
  return Constants.expoConfig?.version ?? '0.0.0';
}

let inflightCheck: Promise<void> | null = null;

export const useUpdateStore = create<UpdateState>((set, get) => ({
  status: 'idle',
  release: null,
  currentVersion: getCurrentVersion(),
  progress: 0,
  error: null,
  installFailed: false,
  dismissedVersion: null,

  check: async () => {
    if (inflightCheck) return inflightCheck;
    inflightCheck = (async () => {
      set({ status: 'checking', error: null, installFailed: false });
      try {
        const release = await fetchAvailableUpdate(get().currentVersion);
        if (release) {
          set({ status: 'available', release, progress: 0 });
        } else {
          set({ status: 'upToDate', release: null });
        }
      } catch {
        set({ status: 'error', error: strings.atualizacoes.loadError });
      } finally {
        inflightCheck = null;
      }
    })();
    return inflightCheck;
  },

  downloadAndInstall: async () => {
    const { release, status } = get();
    if (!release || status === 'downloading' || status === 'installing') return;
    set({ status: 'downloading', progress: 0, error: null, installFailed: false });
    let phase: 'download' | 'install' = 'download';
    try {
      const file = await downloadApk(release.apkUrl, (progress) => set({ progress }));
      phase = 'install';
      set({ status: 'installing', progress: 1 });
      await installApk(file);
      set({ status: 'available' });
    } catch {
      set({
        status: 'available',
        installFailed: phase === 'install',
        error:
          phase === 'install'
            ? strings.atualizacoes.installError
            : strings.atualizacoes.downloadError,
      });
    }
  },

  openSettings: async () => {
    await openInstallPermissionSettings();
  },

  dismiss: () => {
    const { release } = get();
    set({ dismissedVersion: release?.version ?? null });
  },

  resetAfterInstallAttempt: () => {
    set({ installFailed: false, error: null });
  },
}));
