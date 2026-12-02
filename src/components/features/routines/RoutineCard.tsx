import { StyleSheet, Text, View } from 'react-native';

import { Button, Card } from '@/components/ui';
import type { Routine } from '@/db/repositories/routine-repository';
import { strings } from '@/i18n/pt-BR';
import { spacing, useTheme } from '@/theme';

export interface RoutineCardProps {
  routine: Routine;
  onPress?: (routine: Routine) => void;
  onToggleActive?: (id: string, active: boolean) => void;
}

export function RoutineCard({ routine, onPress, onToggleActive }: RoutineCardProps) {
  const { colors } = useTheme();
  const t = strings.rotinas;
  const kind = routine.kind === 'skin' ? t.kindSkin : t.kindHair;
  const period =
    routine.period === 'morning'
      ? t.periodMorning
      : routine.period === 'night'
        ? t.periodNight
        : t.periodWeekly;
  const days =
    routine.daysOfWeek.length === 0
      ? ''
      : ` · ${routine.daysOfWeek.map((d) => t.days[d]).join(' ')}`;

  return (
    <Card
      onPress={onPress ? () => onPress(routine) : undefined}
      accessibilityLabel={routine.name}
      style={styles.card}
    >
      <View style={styles.header}>
        <Text style={[styles.title, { color: colors.text }]}>{routine.name}</Text>
      </View>
      <Text style={{ color: colors.textMuted }}>{`${kind} · ${period}${days}`}</Text>
      <View style={styles.row}>
        <Button label={t.edit} variant="outline" onPress={() => onPress?.(routine)} />
        <Button
          label={t.active}
          variant="secondary"
          onPress={() => onToggleActive?.(routine.id, !routine.active)}
        />
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.sm },
  header: { flexDirection: 'row', justifyContent: 'space-between' },
  title: { fontWeight: '700' },
  row: { flexDirection: 'row', gap: spacing.sm, marginTop: spacing.sm },
});
