import { StyleSheet, Text, View } from 'react-native';

import type { ProgressByType } from '@/hooks/use-progress';
import { CheckSquareIcon, HeartIcon, SparklesIcon } from '@/components/icons';
import { strings } from '@/i18n/pt-BR';
import { fontFamily, fontSizes, radii, spacing, useTheme } from '@/theme';

export interface TypeBreakdownProps {
  byType: ProgressByType;
}

export function TypeBreakdown({ byType }: TypeBreakdownProps) {
  const { colors } = useTheme();
  const total = byType.routine + byType.habit + byType.task;

  const rows = [
    {
      key: 'routine',
      label: strings.progresso.typeRoutine,
      count: byType.routine,
      Icon: SparklesIcon,
    },
    { key: 'habit', label: strings.progresso.typeHabit, count: byType.habit, Icon: HeartIcon },
    { key: 'task', label: strings.progresso.typeTask, count: byType.task, Icon: CheckSquareIcon },
  ] as const;

  return (
    <View style={styles.container}>
      {rows.map(({ key, label, count, Icon }) => {
        const share = total > 0 ? count / total : 0;
        return (
          <View key={key} style={styles.row}>
            <View style={[styles.iconChip, { backgroundColor: colors.surfaceMuted }]}>
              <Icon color={colors.textMuted} size={18} />
            </View>
            <Text style={[styles.label, { color: colors.text }]}>{label}</Text>
            <View style={[styles.barTrack, { backgroundColor: colors.surfaceMuted }]}>
              <View
                style={[
                  styles.barFill,
                  { width: `${Math.round(share * 100)}%`, backgroundColor: colors.primary },
                ]}
              />
            </View>
            <Text style={[styles.count, { color: colors.textMuted }]}>{count}</Text>
          </View>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: spacing.sm },
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm },
  iconChip: {
    width: 34,
    height: 34,
    borderRadius: radii.sm,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: {
    fontFamily: fontFamily.semibold,
    fontSize: fontSizes.body,
    width: 84,
  },
  barTrack: {
    flex: 1,
    height: 10,
    borderRadius: radii.pill,
    overflow: 'hidden',
  },
  barFill: { height: '100%', borderRadius: radii.pill },
  count: {
    fontFamily: fontFamily.bold,
    fontSize: fontSizes.body,
    minWidth: 28,
    textAlign: 'right',
  },
});
