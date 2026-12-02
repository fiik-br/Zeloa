import { useState } from 'react';
import { ActivityIndicator, Pressable, StyleSheet, Text } from 'react-native';
import type { StyleProp, TextStyle, ViewStyle } from 'react-native';

import { fontFamily, fontSizes, radii, spacing, touchTarget, useTheme } from '@/theme';
import type { ButtonVariant } from './types';

export interface ButtonProps {
  label: string;
  onPress: () => void;
  variant?: ButtonVariant;
  disabled?: boolean;
  loading?: boolean;
  fullWidth?: boolean;
  accessibilityLabel?: string;
  accessibilityHint?: string;
  style?: StyleProp<ViewStyle>;
  textStyle?: StyleProp<TextStyle>;
  testID?: string;
}

export function Button({
  label,
  onPress,
  variant = 'primary',
  disabled = false,
  loading = false,
  fullWidth = false,
  accessibilityLabel,
  accessibilityHint,
  style,
  textStyle,
  testID,
}: ButtonProps) {
  const { colors } = useTheme();
  const [focused, setFocused] = useState(false);
  const isDisabled = disabled || loading;
  const backgroundColor = isDisabled
    ? colors.disabled
    : variant === 'primary'
      ? colors.primary
      : variant === 'secondary'
        ? colors.secondary
        : variant === 'danger'
          ? colors.error
          : variant === 'outline'
            ? colors.surface
            : 'transparent';
  const textColor = isDisabled
    ? colors.onDisabled
    : variant === 'primary'
      ? colors.onPrimary
      : variant === 'secondary'
        ? colors.onSecondary
        : variant === 'danger'
          ? colors.onError
          : colors.text;
  const borderColor = variant === 'outline' ? colors.border : 'transparent';

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityHint={accessibilityHint}
      accessibilityState={{ disabled: isDisabled, busy: loading }}
      android_ripple={{ color: colors.text, borderless: false }}
      disabled={isDisabled}
      hitSlop={4}
      onPress={onPress}
      onFocus={() => setFocused(true)}
      onBlur={() => setFocused(false)}
      testID={testID}
      style={({ pressed }) => [
        styles.button,
        {
          backgroundColor,
          borderColor: focused ? colors.focus : borderColor,
          borderWidth: focused ? 2 : 1,
          opacity: pressed ? 0.82 : 1,
        },
        fullWidth ? styles.fullWidth : null,
        style,
      ]}
    >
      {loading ? <ActivityIndicator color={textColor} size="small" /> : null}
      <Text style={[styles.label, { color: textColor }, textStyle]}>{label}</Text>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  button: {
    minHeight: touchTarget,
    minWidth: touchTarget,
    borderRadius: radii.md,
    borderWidth: 1,
    paddingHorizontal: spacing.xl,
    paddingVertical: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.sm,
  },
  fullWidth: { width: '100%' },
  label: {
    fontFamily: fontFamily.bold,
    fontSize: fontSizes.body,
    textAlign: 'center',
  },
});
