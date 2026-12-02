import { useMemo, useState } from 'react';
import { ScrollView, StyleSheet, Text } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';

import { Button, Header } from '@/components/ui';
import { TaskForm } from '@/components/features/tasks/TaskForm';
import { useTasks } from '@/hooks/use-tasks';
import type { Task } from '@/db/repositories/task-repository';
import { toTimeOfDay } from '@/utils/routine';
import { strings } from '@/i18n/pt-BR';
import { spacing, useTheme } from '@/theme';

export default function EditTaskScreen() {
  const { colors } = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const { tasks, habits, updateTask, deleteTask } = useTasks();
  const [error, setError] = useState<string | null>(null);
  const task = useMemo<Task | null>(() => {
    if (!id) return null;
    return [...tasks, ...habits].find((t) => t.id === id) ?? null;
  }, [id, tasks, habits]);

  const isHabit = task?.category === 'habit';

  return (
    <SafeAreaView
      edges={['top', 'left', 'right']}
      style={[styles.safeArea, { backgroundColor: colors.background }]}
    >
      <ScrollView contentContainerStyle={styles.content}>
        <Header title={strings.rotinas.edit} />
        {error ? <Text style={{ color: colors.errorText }}>{error}</Text> : null}
        {task ? (
          <TaskForm
            mode={isHabit ? 'habit' : 'task'}
            defaultValues={{
              title: task.title,
              description: task.description,
              category: task.category,
              recurrenceType: task.recurrenceType,
              timeOfDay: toTimeOfDay(task.timeOfDay),
              reminderTime: task.reminderTime,
              active: task.active,
              everyNDays:
                typeof task.recurrenceConfig.everyNDays === 'number'
                  ? task.recurrenceConfig.everyNDays
                  : undefined,
              dayOfMonth:
                typeof task.recurrenceConfig.dayOfMonth === 'number'
                  ? task.recurrenceConfig.dayOfMonth
                  : undefined,
            }}
            onSubmit={async (input) => {
              try {
                if (id) await updateTask(id, input);
                router.back();
              } catch {
                setError(strings.tarefas.error);
              }
            }}
          />
        ) : null}
        {id ? (
          <Button
            label={strings.tarefas.delete}
            variant="danger"
            onPress={async () => {
              await deleteTask(id);
              router.back();
            }}
            fullWidth
          />
        ) : null}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  content: { padding: spacing.xl, gap: spacing.md },
});
