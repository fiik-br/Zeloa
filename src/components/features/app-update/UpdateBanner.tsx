import { Pressable, StyleSheet, Text, View } from 'react-native';

import { CloseIcon } from '@/components/icons';
import { strings } from '@/i18n/pt-BR';
import { useUpdateStore } from '@/store/update-store';
import { fontFamily, fontSizes, radii, spacing, touchTarget, useTheme } from '@/theme';

/**
 * Faixa discreta no rodapé quando há versão nova. Some ao dispensar
 * (volta a aparecer na próxima abertura do app) e durante o download
 * mostra o progresso.
 */
export function UpdateBanner() {
  const { colors } = useTheme();
  const t = strings.atualizacoes;
  const status = useUpdateStore((state) => state.status);
  const release = useUpdateStore((state) => state.release);
  const dismissedVersion = useUpdateStore((state) => state.dismissedVersion);
  const progress = useUpdateStore((state) => state.progress);
  const downloadAndInstall = useUpdateStore((state) => state.downloadAndInstall);
  const dismiss = useUpdateStore((state) => state.dismiss);

  const busy = status === 'downloading' || status === 'installing';
  const visible =
    release !== null && (busy || (status === 'available' && dismissedVersion !== release.version));

  if (!visible) return null;

  const percent = Math.round(progress * 100);
  const label = busy
    ? status === 'installing'
      ? t.installing
      : `${t.downloading} ${percent}%`
    : t.downloadInstall;

  return (
    <View
      style={[
        styles.container,
        { backgroundColor: colors.primary, borderColor: colors.borderStrong },
      ]}
    >
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={`${t.availableTitle}: ${release.version}`}
        onPress={() => {
          if (!busy) void downloadAndInstall();
        }}
        style={styles.action}
        testID="update-banner-action"
      >
        <Text style={[styles.actionLabel, { color: colors.onPrimary }]}>{label}</Text>
        {!busy ? (
          <Text style={[styles.versionLabel, { color: colors.onPrimary }]}>{release.version}</Text>
        ) : null}
      </Pressable>
      {!busy ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t.dismiss}
          hitSlop={8}
          onPress={dismiss}
          style={styles.dismiss}
          testID="update-banner-dismiss"
        >
          <CloseIcon color={colors.onPrimary} size={18} />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    position: 'absolute',
    left: spacing.xl,
    right: spacing.xl,
    bottom: spacing.xxl + touchTarget,
    flexDirection: 'row',
    alignItems: 'center',
    borderRadius: radii.xl,
    borderWidth: 1,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    elevation: 6,
    shadowColor: '#000000',
    shadowOpacity: 0.2,
    shadowRadius: 8,
    shadowOffset: { width: 0, height: 4 },
  },
  action: { flex: 1, flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  actionLabel: { fontFamily: fontFamily.bold, fontSize: fontSizes.body },
  versionLabel: { fontFamily: fontFamily.semibold, fontSize: fontSizes.caption, opacity: 0.85 },
  dismiss: { padding: spacing.xs },
});
