import { StyleSheet, View } from 'react-native';

import { EmptyState } from '@/components/ui';
import { RoutineCard } from '@/components/features/routines/RoutineCard';
import type { Routine } from '@/db/repositories/routine-repository';
import { strings } from '@/i18n/pt-BR';
import { spacing } from '@/theme';

export interface RoutineListProps {
  routines: Routine[];
  onPress?: (routine: Routine) => void;
  onToggleActive?: (id: string, active: boolean) => void;
}

export function RoutineList({ routines, onPress, onToggleActive }: RoutineListProps) {
  if (routines.length === 0) {
    return <EmptyState title={strings.rotinas.empty} />;
  }
  return (
    <View style={styles.container}>
      {routines.map((routine) => (
        <RoutineCard
          key={routine.id}
          routine={routine}
          onPress={onPress}
          onToggleActive={onToggleActive}
        />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({ container: { gap: spacing.md } });
