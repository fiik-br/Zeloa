import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { StyleProp, TextStyle, ViewStyle } from 'react-native';
import Animated, { ZoomIn } from 'react-native-reanimated';

import { CheckIcon } from '@/components/icons';
import { fontFamily, fontSizes, radii, spacing, touchTarget, useTheme } from '@/theme';

export interface CheckboxProps {
  label: string;
  value: boolean;
  onValueChange: (value: boolean) => void;
  disabled?: boolean;
  accessibilityLabel?: string;
  accessibilityHint?: string;
  style?: StyleProp<ViewStyle>;
  labelStyle?: StyleProp<TextStyle>;
  testID?: string;
}

export function Checkbox({
  label,
  value,
  onValueChange,
  disabled = false,
  accessibilityLabel,
  accessibilityHint,
  style,
  labelStyle,
  testID,
}: CheckboxProps) {
  const { colors } = useTheme();
  const [focused, setFocused] = useState(false);

  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ checked: value, disabled }}
      disabled={disabled}
      hitSlop={4}
      onPress={() => onValueChange(!value)}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      testID={testID}
      style={({ pressed }) => [
        styles.row,
        pressed ? styles.pressed : null,
        disabled ? styles.disabled : null,
        focused ? { borderWidth: 1, borderColor: colors.focus, borderRadius: radii.sm } : null,
        style,
      ]}
    >
      <View
        style={[
          styles.box,
          {
            backgroundColor: value ? colors.primary : colors.surface,
            borderColor: value ? colors.primary : colors.borderStrong,
          },
        ]}
      >
        {value ? (
          <Animated.View entering={ZoomIn.duration(120)}>
            <CheckIcon color={colors.onPrimary} size={18} strokeWidth={2.5} />
          </Animated.View>
        ) : null}
      </View>
      <Text style={[styles.label, { color: colors.text }, labelStyle]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  row: {
    minHeight: touchTarget,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.xs,
  },
  pressed: { opacity: 0.82 },
  disabled: { opacity: 0.55 },
  box: {
    width: 24,
    height: 24,
    borderRadius: radii.sm / 2,
    borderWidth: 2,
    alignItems: 'center',
    justifyContent: 'center',
  },
  label: { flex: 1, fontFamily: fontFamily.regular, fontSize: fontSizes.body },
});
