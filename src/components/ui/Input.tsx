import { StyleSheet, Text, TextInput, View } from 'react-native';
import type { StyleProp, TextInputProps, TextStyle, ViewStyle } from 'react-native';

import { fontFamily, fontSizes, radii, spacing, touchTarget, useTheme } from '@/theme';

export interface InputProps extends TextInputProps {
  label?: string;
  error?: string;
  helperText?: string;
  disabled?: boolean;
  containerStyle?: StyleProp<ViewStyle>;
  labelStyle?: StyleProp<TextStyle>;
  errorStyle?: StyleProp<TextStyle>;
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
  accessibilityLabel,
  accessibilityHint,
  editable = true,
  placeholderTextColor,
  multiline = false,
  ...inputProps
}: InputProps) {
  const { colors } = useTheme();
  const isEditable = editable && !disabled;
  const hint = error ? [accessibilityHint, error].filter(Boolean).join('. ') : accessibilityHint;

  return (
    <View style={[styles.container, containerStyle]}>
      {label ? (
        <Text style={[styles.label, { color: colors.text }, labelStyle]}>{label}</Text>
      ) : null}
      <TextInput
        {...inputProps}
        accessibilityLabel={accessibilityLabel ?? label ?? inputProps.placeholder}
        accessibilityHint={hint}
        accessibilityState={{ disabled: !isEditable }}
        editable={isEditable}
        multiline={multiline}
        placeholderTextColor={placeholderTextColor ?? colors.textMuted}
        selectionColor={colors.primary}
        style={[
          styles.input,
          multiline ? styles.multiline : null,
          {
            backgroundColor: colors.surface,
            borderColor: error ? colors.error : colors.border,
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
