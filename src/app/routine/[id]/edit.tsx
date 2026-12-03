import { useCallback, useEffect, useState } from 'react';
import { ScrollView, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';

import { Button, Header } from '@/components/ui';
import { RoutineForm, type RoutineFormValues } from '@/components/features/routines/RoutineForm';
import { useRoutines } from '@/hooks/use-routines';
import type { Routine, RoutineStep } from '@/db/repositories/routine-repository';
import type { RoutineStepInput } from '@/db/validation';
import { strings } from '@/i18n/pt-BR';
import { spacing, useTheme } from '@/theme';

export default function EditRoutineScreen() {
  const { colors } = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { updateRoutine, replaceSteps, deleteRoutine, listSteps, getRoutine } = useRoutines();
  const [routine, setRoutine] = useState<Routine | null>(null);
  const [steps, setSteps] = useState<RoutineStepInput[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    if (!id) return;
    setLoading(true);
    setError(null);
    try {
      const [found, routineSteps] = await Promise.all([getRoutine(id), listSteps(id)]);
      setRoutine(found);
      setSteps((routineSteps ?? []).map(toStepInput));
    } catch {
      setError(strings.rotinas.loadError);
    } finally {
      setLoading(false);
    }
  }, [id, listSteps, getRoutine]);

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void load();
  }, [load]);

  async function onSubmit(values: RoutineFormValues, formSteps: RoutineStepInput[]) {
    if (!id) return;
    await updateRoutine(id, {
      name: values.name,
      kind: values.kind,
      period: values.period,
      daysOfWeek: values.daysOfWeek,
      reminderTime: values.reminderTime,
      accent: values.accent,
      icon: values.icon,
      active: values.active,
    });
    await replaceSteps(id, formSteps);
    router.back();
  }

  return (
    <SafeAreaView
      edges={['top', 'left', 'right']}
      style={[styles.safeArea, { backgroundColor: colors.background }]}
    >
      <ScrollView contentContainerStyle={styles.content}>
        <Header title={strings.rotinas.edit} />
        {loading ? <Text style={{ color: colors.textMuted }}>{strings.common.loading}</Text> : null}
        {error ? <Text style={{ color: colors.errorText }}>{error}</Text> : null}
        {routine ? (
          <RoutineForm
            defaultValues={{
              name: routine.name,
              kind: routine.kind,
              period: routine.period,
              daysOfWeek: routine.daysOfWeek,
              reminderTime: routine.reminderTime,
              accent: routine.accent,
              icon: routine.icon,
              active: routine.active,
            }}
            initialSteps={steps}
            onSubmit={onSubmit}
            submitLabel={strings.rotinas.save}
          />
        ) : null}
        {id ? (
          <Button
            label={strings.rotinas.delete}
            variant="danger"
            onPress={async () => {
              await deleteRoutine(id);
              router.back();
            }}
            fullWidth
          />
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

function toStepInput(step: RoutineStep): RoutineStepInput {
  return {
    id: step.id,
    title: step.title,
    instruction: step.instruction,
    productId: step.productId,
    waitSeconds: step.waitSeconds,
    position: step.position,
  };
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  content: { padding: spacing.xl, gap: spacing.md },
});
