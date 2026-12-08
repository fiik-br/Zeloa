import Constants from 'expo-constants';
import { File, Paths } from 'expo-file-system';
import * as IntentLauncher from 'expo-intent-launcher';
import { Platform } from 'react-native';

export const UPDATE_APK_FILENAME = 'zeloa-update.apk';

/** `Intent.FLAG_GRANT_READ_URI_PERMISSION` + `Intent.FLAG_ACTIVITY_NEW_TASK`. */
export const INSTALL_INTENT_FLAGS = 0x00000001 | 0x10000000;
export const APK_MIME_TYPE = 'application/vnd.android.package-archive';
export const VIEW_INTENT_ACTION = 'android.intent.action.VIEW';
export const MANAGE_UNKNOWN_SOURCES_ACTION = 'android.settings.MANAGE_UNKNOWN_APP_SOURCES';

/** URI `content://` utilizável por outros apps (instalador) no Android. */
export function apkContentUri(file: File): string {
  const contentUri = (file as File & { contentUri?: string }).contentUri;
  return contentUri && contentUri.length > 0 ? contentUri : file.uri;
}

/** Baixa o APK da atualização para o cache, reportando progresso 0..1. */
export async function downloadApk(
  url: string,
  onProgress?: (progress: number) => void,
): Promise<File> {
  const destination = new File(Paths.cache, UPDATE_APK_FILENAME);
  if (destination.exists) {
    destination.delete();
  }

  const task = File.createDownloadTask(url, destination, {
    onProgress: ({ bytesWritten, totalBytes }) => {
      if (totalBytes > 0) onProgress?.(Math.min(bytesWritten / totalBytes, 1));
    },
  });
  const file = await task.downloadAsync();
  if (!file) {
    throw new Error('APK download did not produce a file');
  }
  onProgress?.(1);
  return file;
}

/** Abre o instalador do sistema para o APK baixado. */
export async function installApk(file: File): Promise<void> {
  if (Platform.OS !== 'android') {
    throw new Error('APK installation is only supported on Android');
  }
  await IntentLauncher.startActivityAsync(VIEW_INTENT_ACTION, {
    data: apkContentUri(file),
    flags: INSTALL_INTENT_FLAGS,
    type: APK_MIME_TYPE,
  });
}

/** Abre as configurações "instalar apps desconhecidos" para este app. */
export async function openInstallPermissionSettings(): Promise<void> {
  if (Platform.OS !== 'android') return;
  const packageName = Constants.expoConfig?.android?.package ?? 'com.zeloa.app';
  await IntentLauncher.startActivityAsync(MANAGE_UNKNOWN_SOURCES_ACTION, {
    data: `package:${packageName}`,
  });
}
