import { Alert, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';

import { BellIcon, PlusIcon, SparklesIcon } from '@/components/icons';
import { RoutineBlock } from '@/components/features/routines/RoutineBlock';
import { Button, EmptyState, Header } from '@/components/ui';
import { useRoutineProgress } from '@/hooks/use-routine-progress';
import { useRoutines } from '@/hooks/use-routines';
import { strings } from '@/i18n/pt-BR';
import { fontFamily, fontSizes, radii, spacing, useTheme } from '@/theme';
import { todayLocalDateKey } from '@/utils/date';

export default function RotinasScreen() {
  const { colors } = useTheme();
  const { routines, loading, error, reload } = useRoutines();
  const { progress } = useRoutineProgress(todayLocalDateKey());
  const t = strings.rotinas;

  return (
    <SafeAreaView
      edges={['top', 'left', 'right']}
      style={[styles.safeArea, { backgroundColor: colors.background }]}
    >
      <ScrollView contentContainerStyle={styles.content} style={styles.screen}>
        <Header
          eyebrow={t.eyebrow}
          title={t.myRoutines}
          right={
            <Pressable
              accessibilityRole="button"
              accessibilityLabel={t.remindersSoonTitle}
              hitSlop={8}
              onPress={() =>
                Alert.alert(t.remindersSoonTitle, t.remindersSoonBody, [
                  { text: strings.common.close, style: 'cancel' },
                ])
              }
              style={[
                styles.iconButton,
                { borderColor: colors.border, backgroundColor: colors.surface },
              ]}
              testID="reminders-button"
            >
              <BellIcon color={colors.primary} size={20} />
            </Pressable>
          }
        />

        {loading ? <Text style={{ color: colors.textMuted }}>{strings.common.loading}</Text> : null}
        {error ? (
          <View style={styles.section}>
            <Text style={{ color: colors.errorText }}>{error}</Text>
            <Button label={strings.common.retry} variant="outline" onPress={() => void reload()} />
          </View>
        ) : null}

        {!loading && !error ? (
          routines.length === 0 ? (
            <EmptyState
              icon={<SparklesIcon color={colors.primary} size={44} />}
              title={t.emptyTitle}
              description={t.empty}
              actionLabel={t.new}
              onAction={() => router.push('/routine/new')}
            />
          ) : (
            <View style={styles.grid}>
              {routines.map((routine) => (
                <RoutineBlock
                  key={routine.id}
                  routine={routine}
                  stepsTotal={progress[routine.id]?.total ?? 0}
                  stepsDone={progress[routine.id]?.done ?? 0}
                  onPress={(selected) => router.push(`/routine/${selected.id}`)}
                />
              ))}
            </View>
          )
        ) : null}

        {routines.length > 0 ? (
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t.newBlock}
            onPress={() => router.push('/routine/new')}
            style={[styles.newBlock, { backgroundColor: colors.primarySoft }]}
            testID="new-routine-button"
          >
            <PlusIcon color={colors.primary} size={18} />
            <Text style={[styles.newBlockLabel, { color: colors.primary }]}>{t.newBlock}</Text>
          </Pressable>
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
  grid: {
    flexDirection: 'row',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    rowGap: spacing.md,
  },
  iconButton: {
    width: 44,
    height: 44,
    borderRadius: radii.pill,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  newBlock: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
    borderRadius: radii.pill,
    paddingVertical: spacing.md,
    marginTop: spacing.sm,
  },
  newBlockLabel: {
    fontFamily: fontFamily.bold,
    fontSize: fontSizes.body,
  },
});
