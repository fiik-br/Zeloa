import { Pressable, StyleSheet, Text, View } from 'react-native';

import type { ProgressPeriod } from '@/hooks/use-progress';
import { strings } from '@/i18n/pt-BR';
import { fontFamily, fontSizes, radii, spacing, useTheme } from '@/theme';

export interface PeriodSelectorProps {
  value: ProgressPeriod;
  onChange: (period: ProgressPeriod) => void;
}

const OPTIONS: { value: ProgressPeriod; label: string }[] = [
  { value: 7, label: strings.progresso.sevenDays },
  { value: 30, label: strings.progresso.thirtyDays },
  { value: 90, label: strings.progresso.ninetyDays },
];

export function PeriodSelector({ value, onChange }: PeriodSelectorProps) {
  const { colors } = useTheme();

  return (
    <View
      accessibilityRole="tablist"
      style={[styles.container, { backgroundColor: colors.surfaceMuted }]}
    >
      {OPTIONS.map((option) => {
        const selected = option.value === value;
        return (
          <Pressable
            key={option.value}
            accessibilityRole="tab"
            accessibilityState={{ selected }}
            accessibilityLabel={option.label}
            onPress={() => onChange(option.value)}
            style={[styles.option, selected ? { backgroundColor: colors.surface } : null]}
            testID={`period-${option.value}`}
          >
            <Text style={[styles.label, { color: selected ? colors.primary : colors.textMuted }]}>
              {option.label}
            </Text>
          </Pressable>
        );
      })}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignSelf: 'flex-start',
    borderRadius: radii.pill,
    padding: 4,
    gap: spacing.xs,
  },
  option: {
    borderRadius: radii.pill,
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.lg,
  },
  label: {
    fontFamily: fontFamily.bold,
    fontSize: fontSizes.caption,
  },
});
