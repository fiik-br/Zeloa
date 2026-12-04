import { useState } from 'react';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { StyleProp, ViewStyle } from 'react-native';

import { CheckIcon, ChevronDownIcon } from '@/components/icons';
import { strings } from '@/i18n/pt-BR';
import { fontFamily, fontSizes, radii, spacing, touchTarget, useTheme } from '@/theme';

import { Sheet } from './Sheet';

export interface SelectOption<T extends string> {
  value: T;
  label: string;
}

export interface SelectProps<T extends string> {
  label: string;
  options: readonly SelectOption<T>[];
  value: T | null;
  onValueChange: (value: T) => void;
  placeholder?: string;
  disabled?: boolean;
  accessibilityLabel?: string;
  accessibilityHint?: string;
  style?: StyleProp<ViewStyle>;
}

export function Select<T extends string>({
  label,
  options,
  value,
  onValueChange,
  placeholder = strings.select.placeholder,
  disabled = false,
  accessibilityLabel,
  accessibilityHint,
  style,
}: SelectProps<T>) {
  const { colors } = useTheme();
  const [open, setOpen] = useState(false);
  const [focused, setFocused] = useState(false);
  const selectedOption = options.find((option) => option.value === value);
  const selectionLabel = `${accessibilityLabel ?? label}, ${selectedOption?.label ?? placeholder}`;

  return (
    <View style={[styles.container, style]}>
      <Text style={[styles.label, { color: colors.text }]}>{label}</Text>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={selectionLabel}
        accessibilityHint={accessibilityHint}
        accessibilityState={{ disabled, expanded: open }}
        disabled={disabled}
        onPress={() => setOpen(true)}
        onFocus={() => setFocused(true)}
        onBlur={() => setFocused(false)}
        hitSlop={4}
        style={({ pressed }) => [
          styles.trigger,
          {
            backgroundColor: colors.surface,
            borderColor: focused ? colors.focus : colors.borderStrong,
            borderWidth: focused ? 2 : 1,
          },
          pressed ? styles.pressed : null,
          disabled ? styles.disabled : null,
        ]}
      >
        <Text style={[styles.value, { color: selectedOption ? colors.text : colors.textMuted }]}>
          {selectedOption?.label ?? placeholder}
        </Text>
        <ChevronDownIcon color={colors.textMuted} size={20} strokeWidth={2} />
      </Pressable>

      <Sheet title={label} visible={open} onClose={() => setOpen(false)}>
        {options.length === 0 ? (
          <Text style={[styles.empty, { color: colors.textMuted }]}>{strings.select.empty}</Text>
        ) : (
          options.map((option) => {
            const selected = option.value === value;
            return (
              <Pressable
                key={option.value}
                accessibilityRole="button"
                accessibilityLabel={option.label}
                accessibilityState={{ selected }}
                onPress={() => {
                  onValueChange(option.value);
                  setOpen(false);
                }}
                style={({ pressed }) => [
                  styles.option,
                  {
                    backgroundColor: selected ? colors.surfaceMuted : colors.surface,
                    borderColor: colors.borderStrong,
                  },
                  pressed ? styles.pressed : null,
                ]}
              >
                <Text style={[styles.optionLabel, { color: colors.text }]}>{option.label}</Text>
                {selected ? (
                  <CheckIcon color={colors.successText} size={20} strokeWidth={2.5} />
                ) : null}
              </Pressable>
            );
          })
        )}
      </Sheet>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: spacing.xs },
  label: { fontFamily: fontFamily.semibold, fontSize: fontSizes.body },
  trigger: {
    minHeight: touchTarget,
    borderRadius: radii.md,
    borderWidth: 1,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  value: { flex: 1, fontFamily: fontFamily.regular, fontSize: fontSizes.body },
  pressed: { opacity: 0.82 },
  disabled: { opacity: 0.55 },
  option: {
    minHeight: touchTarget,
    borderRadius: radii.md,
    borderWidth: 1,
    paddingHorizontal: spacing.lg,
    paddingVertical: spacing.md,
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    gap: spacing.md,
  },
  optionLabel: {
    flex: 1,
    fontFamily: fontFamily.regular,
    fontSize: fontSizes.body,
  },
  empty: {
    paddingVertical: spacing.lg,
    fontFamily: fontFamily.regular,
    fontSize: fontSizes.body,
  },
});
