import { ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router } from 'expo-router';

import { Header } from '@/components/ui';
import { RoutineForm, type RoutineFormValues } from '@/components/features/routines/RoutineForm';
import { useRoutines } from '@/hooks/use-routines';
import type { RoutineStepInput } from '@/db/validation';
import { strings } from '@/i18n/pt-BR';
import { spacing, useTheme } from '@/theme';

export default function NewRoutineScreen() {
  const { colors } = useTheme();
  const { createRoutine } = useRoutines();

  async function onSubmit(values: RoutineFormValues, steps: RoutineStepInput[]) {
    await createRoutine(
      {
        name: values.name,
        kind: values.kind,
        period: values.period,
        daysOfWeek: values.daysOfWeek,
        reminderTime: values.reminderTime,
        active: values.active,
      },
      steps,
    );
    router.back();
  }

  return (
    <SafeAreaView
      edges={['top', 'left', 'right']}
      style={[styles.safeArea, { backgroundColor: colors.background }]}
    >
      <ScrollView contentContainerStyle={styles.content}>
        <Header title={strings.rotinas.new} />
        <RoutineForm onSubmit={onSubmit} submitLabel={strings.rotinas.save} />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  content: { padding: spacing.xl, gap: spacing.md },
});
