import { useState } from 'react';
import { StyleSheet, Text, TextInput, View } from 'react-native';
import type { StyleProp, TextInputProps, TextStyle, ViewStyle } from 'react-native';
import type { ComponentRef, Ref } from 'react';

import { fontFamily, fontSizes, radii, spacing, touchTarget, useTheme } from '@/theme';

export interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
  helperText?: string;
  disabled?: boolean;
  containerStyle?: StyleProp<ViewStyle>;
  labelStyle?: StyleProp<TextStyle>;
  errorStyle?: StyleProp<TextStyle>;
  ref?: Ref<ComponentRef<typeof TextInput>>;
}

export function Input({
  label,
  error,
  helperText,
  disabled = false,
  containerStyle,
  labelStyle,
  errorStyle,
  style,
  ref,
  accessibilityLabel,
  accessibilityHint,
  accessibilityState,
  selectionColor,
  onFocus,
  onBlur,
  editable = true,
  placeholderTextColor,
  multiline = false,
  ...inputProps
}: InputProps) {
  const { colors } = useTheme();
  const [focused, setFocused] = useState(false);
  const isEditable = editable && !disabled;
  const hint = error ? [accessibilityHint, error].filter(Boolean).join('. ') : accessibilityHint;

  return (
    <View style={[styles.container, containerStyle]}>
      {label ? (
        <Text style={[styles.label, { color: colors.text }, labelStyle]}>{label}</Text>
      ) : null}
      <TextInput
        {...inputProps}
        ref={ref}
        accessibilityLabel={accessibilityLabel ?? label ?? inputProps.placeholder}
        accessibilityHint={hint}
        accessibilityState={{ ...accessibilityState, disabled: !isEditable }}
        editable={isEditable}
        multiline={multiline}
        onFocus={(event) => {
          setFocused(true);
          onFocus?.(event);
        }}
        onBlur={(event) => {
          setFocused(false);
          onBlur?.(event);
        }}
        placeholderTextColor={placeholderTextColor ?? colors.textMuted}
        selectionColor={selectionColor ?? colors.primary}
        style={[
          styles.input,
          multiline ? styles.multiline : null,
          {
            backgroundColor: colors.surface,
            borderColor: error ? colors.error : focused ? colors.focus : colors.borderStrong,
            borderWidth: focused ? 2 : 1,
            color: colors.text,
          },
          !isEditable ? { opacity: 0.55 } : null,
          style,
        ]}
      />
      {error ? (
        <Text
          accessibilityLiveRegion="polite"
          style={[styles.message, { color: colors.errorText }, errorStyle]}
        >
          {error}
        </Text>
      ) : helperText ? (
        <Text style={[styles.message, { color: colors.textMuted }]}>{helperText}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: spacing.xs },
  label: { fontFamily: fontFamily.semibold, fontSize: fontSizes.body },
  input: {
    minHeight: touchTarget,
    borderRadius: radii.md,
    borderWidth: 1,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    fontFamily: fontFamily.regular,
    fontSize: fontSizes.body,
  },
  multiline: { minHeight: 96, textAlignVertical: 'top' },
  message: { fontFamily: fontFamily.regular, fontSize: fontSizes.caption },
});
