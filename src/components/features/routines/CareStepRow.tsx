import { Pressable, StyleSheet, Text, View } from 'react-native';

import { CheckIcon, RoutineIcon } from '@/components/icons';
import type { RoutineIconKey } from '@/db/schema';
import { fontFamily, fontSizes, radii, spacing, useTheme } from '@/theme';

export interface CareStepRowProps {
  icon: RoutineIconKey;
  /** Cor suave do chip (fundo do ícone). */
  soft: string;
  /** Tom profundo do ícone. */
  deep: string;
  title: string;
  meta: string;
  done: boolean;
  disabled?: boolean;
  onToggle: () => void;
}

export function CareStepRow({
  icon,
  soft,
  deep,
  title,
  meta,
  done,
  disabled = false,
  onToggle,
}: CareStepRowProps) {
  const { colors } = useTheme();

  return (
    <View
      style={[styles.container, { backgroundColor: colors.surface, borderColor: colors.border }]}
    >
      <View style={[styles.chip, { backgroundColor: soft }]}>
        <RoutineIcon name={icon} color={deep} size={20} />
      </View>
      <View style={styles.text}>
        <Text numberOfLines={1} style={[styles.title, { color: colors.text }]}>
          {title}
        </Text>
        <Text numberOfLines={1} style={[styles.meta, { color: colors.textMuted }]}>
          {meta}
        </Text>
      </View>
      <Pressable
        accessibilityRole="checkbox"
        accessibilityLabel={title}
        accessibilityState={{ checked: done, disabled }}
        disabled={disabled}
        hitSlop={8}
        onPress={onToggle}
        style={[
          styles.check,
          {
            borderColor: done ? colors.primary : colors.borderStrong,
            backgroundColor: done ? colors.primary : 'transparent',
            opacity: disabled ? 0.4 : 1,
          },
        ]}
        testID={`care-check-${title}`}
      >
        {done ? <CheckIcon color={colors.onPrimary} size={14} strokeWidth={2.4} /> : null}
      </Pressable>
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    borderRadius: radii.lg,
    borderWidth: 1,
    padding: spacing.md,
  },
  chip: {
    width: 42,
    height: 42,
    borderRadius: radii.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: { flex: 1, gap: 2 },
  title: {
    fontFamily: fontFamily.bold,
    fontSize: fontSizes.body,
  },
  meta: {
    fontFamily: fontFamily.regular,
    fontSize: fontSizes.caption,
  },
  check: {
    width: 26,
    height: 26,
    borderRadius: radii.pill,
    borderWidth: 1.6,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
