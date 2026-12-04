import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';

import { Button, Header } from '@/components/ui';
import { TodayList } from '@/components/features/today/TodayList';
import { useToday } from '@/hooks/use-today';
import { strings } from '@/i18n/pt-BR';
import { spacing, useTheme } from '@/theme';

export default function HojeScreen() {
  const { colors } = useTheme();
  const { items, loading, error, reload, toggle } = useToday();
  const t = strings.hoje;

  return (
    <SafeAreaView
      edges={['top', 'left', 'right']}
      style={[styles.safeArea, { backgroundColor: colors.background }]}
    >
      <ScrollView contentContainerStyle={styles.content} style={styles.screen}>
        <Header eyebrow={strings.eyebrow} title={strings.tabs.hoje} />
        <View style={styles.row}>
          <Button
            label={strings.tarefas.new}
            variant="secondary"
            onPress={() => router.push('/task/new')}
          />
          <Button
            label={strings.habitos.new}
            variant="secondary"
            onPress={() => router.push('/task/new?mode=habit')}
          />
        </View>
        {loading ? <Text style={{ color: colors.textMuted }}>{t.loading}</Text> : null}
        {error ? (
          <View style={styles.section}>
            <Text style={{ color: colors.errorText }}>{error}</Text>
            <Button label={t.retry} variant="outline" onPress={() => void reload()} />
          </View>
        ) : null}
        {!loading && !error ? (
          <TodayList items={items} onToggle={(item) => void toggle(item)} />
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  screen: { flex: 1 },
  content: {
    flexGrow: 1,
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.xl,
    gap: spacing.md,
  },
  section: { gap: spacing.sm },
  row: { flexDirection: 'row', gap: spacing.sm },
});
