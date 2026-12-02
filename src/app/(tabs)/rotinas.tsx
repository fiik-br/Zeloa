import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';

import { Button, Header } from '@/components/ui';
import { RoutineList } from '@/components/features/routines/RoutineList';
import { useRoutines } from '@/hooks/use-routines';
import { strings } from '@/i18n/pt-BR';
import { spacing, useTheme } from '@/theme';

export default function RotinasScreen() {
  const { colors } = useTheme();
  const { routines, loading, error, reload, updateRoutine } = useRoutines();
  const t = strings.rotinas;

  return (
    <SafeAreaView
      edges={['top', 'left', 'right']}
      style={[styles.safeArea, { backgroundColor: colors.background }]}
    >
      <ScrollView contentContainerStyle={styles.content} style={styles.screen}>
        <Header title={strings.tabs.rotinas} />
        <Button label={t.new} onPress={() => router.push('/routine/new')} fullWidth />
        {loading ? <Text style={{ color: colors.textMuted }}>{strings.common.loading}</Text> : null}
        {error ? (
          <View style={styles.section}>
            <Text style={{ color: colors.errorText }}>{error}</Text>
            <Button label={strings.common.retry} variant="outline" onPress={() => void reload()} />
          </View>
        ) : null}
        {!loading && !error ? (
          <RoutineList
            routines={routines}
            onPress={(routine) => router.push(`/routine/${routine.id}`)}
            onToggleActive={(id, active) => void updateRoutine(id, { active })}
          />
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
});
