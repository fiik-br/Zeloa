import { StyleSheet, Text } from 'react-native';

import { Button, Card } from '@/components/ui';
import { useReminders } from '@/hooks/use-reminders';
import { strings } from '@/i18n/pt-BR';
import { fontFamily, fontSizes, spacing, useTheme } from '@/theme';

export function ReminderCard() {
  const { colors } = useTheme();
  const t = strings.produtos;
  const { enabled, busy, error, enable, disable } = useReminders();

  return (
    <Card style={styles.card}>
      <Text style={[styles.title, { color: colors.text }]}>{t.remindersTitle}</Text>
      {enabled === null ? (
        <Text style={[styles.body, { color: colors.textMuted }]}>{strings.common.loading}</Text>
      ) : enabled ? (
        <>
          <Text style={[styles.body, { color: colors.successText }]}>{t.remindersScheduled}</Text>
          <Button
            label={t.remindersDisable}
            variant="outline"
            loading={busy}
            testID="reminders-disable-button"
            onPress={() => void disable()}
          />
        </>
      ) : (
        <>
          <Text style={[styles.body, { color: colors.textMuted }]}>{t.remindersDenied}</Text>
          <Button
            label={t.remindersEnable}
            loading={busy}
            testID="reminders-enable-button"
            onPress={() => void enable()}
          />
        </>
      )}
      {error ? <Text style={[styles.body, { color: colors.errorText }]}>{error}</Text> : null}
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.sm, marginTop: spacing.xl },
  title: { fontFamily: fontFamily.bold, fontSize: fontSizes.title },
  body: { fontFamily: fontFamily.regular, fontSize: fontSizes.body },
});
