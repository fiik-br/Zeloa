import { useState } from 'react';
import { Pressable, StyleSheet, Text } from 'react-native';
import type { StyleProp, ViewStyle } from 'react-native';

import { fontFamily, fontSizes, radii, spacing, touchTarget, useTheme } from '@/theme';

export interface ChipProps {
  label: string;
  selected?: boolean;
  disabled?: boolean;
  onPress?: () => void;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
}

export function Chip({
  label,
  selected = false,
  disabled = false,
  onPress,
  accessibilityLabel,
  style,
}: ChipProps) {
  const { colors } = useTheme();
  const backgroundColor = selected ? colors.primary : colors.surface;
  const textColor = selected ? colors.onPrimary : colors.text;
  const isDisabled = disabled || !onPress;
  const [focused, setFocused] = useState(false);

  return (
    <Pressable
      accessibilityRole={onPress ? 'button' : 'text'}
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ selected, disabled: isDisabled }}
      disabled={isDisabled}
      hitSlop={4}
      onPress={onPress}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      style={({ pressed }) => [
        styles.chip,
        {
          backgroundColor,
          borderColor: focused ? colors.focus : selected ? colors.primary : colors.borderStrong,
        },
        pressed ? styles.pressed : null,
        isDisabled ? { opacity: 0.55 } : null,
        style,
      ]}
    >
      <Text
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
        style={[styles.label, { color: textColor }]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  chip: {
    minHeight: touchTarget,
    borderRadius: radii.pill,
    borderWidth: 1,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.sm,
    justifyContent: 'center',
    alignItems: 'center',
  },
  pressed: { opacity: 0.82 },
  label: { fontFamily: fontFamily.semibold, fontSize: fontSizes.body },
});
