import { ScrollView, StyleSheet } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { router, useLocalSearchParams } from 'expo-router';

import { Header } from '@/components/ui';
import { TaskForm } from '@/components/features/tasks/TaskForm';
import { useTasks } from '@/hooks/use-tasks';
import { strings } from '@/i18n/pt-BR';
import { spacing, useTheme } from '@/theme';

export default function NewTaskScreen() {
  const { colors } = useTheme();
  const { createTask } = useTasks();
  const { mode } = useLocalSearchParams<{ mode?: string }>();
  const isHabit = mode === 'habit';

  return (
    <SafeAreaView
      edges={['top', 'left', 'right']}
      style={[styles.safeArea, { backgroundColor: colors.background }]}
    >
      <ScrollView contentContainerStyle={styles.content}>
        <Header title={isHabit ? strings.habitos.new : strings.tarefas.new} />
        <TaskForm
          mode={isHabit ? 'habit' : 'task'}
          submitLabel={isHabit ? strings.habitos.save : strings.tarefas.save}
          onSubmit={async (input) => {
            await createTask(input);
            router.back();
          }}
        />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  content: { padding: spacing.xl, gap: spacing.md },
});
