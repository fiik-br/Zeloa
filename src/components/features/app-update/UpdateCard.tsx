import { StyleSheet, Text, View } from 'react-native';

import { Button, Card, ProgressRing } from '@/components/ui';
import { strings } from '@/i18n/pt-BR';
import { useUpdateStore } from '@/store/update-store';
import { fontFamily, fontSizes, spacing, useTheme } from '@/theme';

export function UpdateCard() {
  const { colors } = useTheme();
  const t = strings.atualizacoes;
  const status = useUpdateStore((state) => state.status);
  const release = useUpdateStore((state) => state.release);
  const currentVersion = useUpdateStore((state) => state.currentVersion);
  const progress = useUpdateStore((state) => state.progress);
  const error = useUpdateStore((state) => state.error);
  const installFailed = useUpdateStore((state) => state.installFailed);
  const check = useUpdateStore((state) => state.check);
  const downloadAndInstall = useUpdateStore((state) => state.downloadAndInstall);
  const openSettings = useUpdateStore((state) => state.openSettings);

  const busy = status === 'downloading' || status === 'installing';
  const percent = Math.round(progress * 100);

  return (
    <Card style={styles.card}>
      <Text style={[styles.title, { color: colors.text }]}>{t.title}</Text>
      <Text style={[styles.body, { color: colors.textMuted }]}>
        {t.currentVersion.replace('{version}', currentVersion)}
      </Text>

      {status === 'checking' ? (
        <Text style={[styles.body, { color: colors.textMuted }]}>{t.checking}</Text>
      ) : null}

      {status === 'upToDate' ? (
        <Text style={[styles.body, { color: colors.successText }]}>{t.upToDate}</Text>
      ) : null}

      {release && (status === 'available' || busy) ? (
        <View style={styles.availableBlock}>
          <Text style={[styles.availableTitle, { color: colors.text }]}>{t.availableTitle}</Text>
          <Text style={[styles.body, { color: colors.textMuted }]}>
            {t.availableBody.replace('{version}', release.version)}
            {release.name && release.name !== release.version ? ` — ${release.name}` : ''}
          </Text>
          {busy ? (
            <View style={styles.progressRow}>
              <ProgressRing
                progress={progress}
                size={44}
                strokeWidth={5}
                accessibilityLabel={t.downloading}
              />
              <Text style={[styles.body, { color: colors.textMuted }]}>
                {status === 'installing' ? t.installing : `${t.downloading} ${percent}%`}
              </Text>
            </View>
          ) : (
            <Button
              label={t.downloadInstall}
              testID="update-download-button"
              onPress={() => void downloadAndInstall()}
            />
          )}
        </View>
      ) : null}

      {error ? <Text style={[styles.body, { color: colors.errorText }]}>{error}</Text> : null}

      {installFailed ? (
        <Button
          label={t.openSettings}
          variant="outline"
          testID="update-open-settings-button"
          onPress={() => void openSettings()}
        />
      ) : null}

      {!busy && status !== 'checking' ? (
        <Button
          label={t.check}
          variant={release ? 'outline' : 'secondary'}
          testID="update-check-button"
          onPress={() => void check()}
        />
      ) : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.sm, marginTop: spacing.xl },
  title: { fontFamily: fontFamily.bold, fontSize: fontSizes.title },
  body: { fontFamily: fontFamily.regular, fontSize: fontSizes.body },
  availableBlock: { gap: spacing.sm },
  availableTitle: { fontFamily: fontFamily.bold, fontSize: fontSizes.body },
  progressRow: { flexDirection: 'row', alignItems: 'center', gap: spacing.md },
});
