import { Pressable, StyleSheet, Text, View } from 'react-native';
import type { StyleProp, ViewStyle } from 'react-native';

import { CloseIcon } from '@/components/icons';
import { strings } from '@/i18n/pt-BR';
import { fontFamily, fontSizes, radii, spacing, touchTarget, useTheme } from '@/theme';

import type { Severity } from './types';

export interface ToastProps {
  title: string;
  message: string;
  variant?: Severity;
  onDismiss?: () => void;
  dismissLabel?: string;
  style?: StyleProp<ViewStyle>;
}

export function Toast({
  title,
  message,
  variant = 'info',
  onDismiss,
  dismissLabel = strings.common.dismiss,
  style,
}: ToastProps) {
  const { colors } = useTheme();
  const accent =
    variant === 'success'
      ? colors.success
      : variant === 'warning'
        ? colors.warning
        : variant === 'error'
          ? colors.error
          : colors.secondary;

  return (
    <View
      style={[
        styles.container,
        {
          backgroundColor: colors.surface,
          borderColor: colors.border,
          borderLeftColor: accent,
        },
        style,
      ]}
    >
      <View
        accessible
        accessibilityRole="alert"
        accessibilityLiveRegion="polite"
        accessibilityLabel={`${title}. ${message}`}
        style={styles.alert}
      >
        <Text style={[styles.title, { color: colors.text }]}>{title}</Text>
        <Text style={[styles.message, { color: colors.textMuted }]}>{message}</Text>
      </View>
      {onDismiss ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={dismissLabel}
          hitSlop={8}
          onPress={onDismiss}
          style={({ pressed }) => [styles.dismiss, { opacity: pressed ? 0.65 : 1 }]}
        >
          <CloseIcon color={colors.textMuted} size={20} strokeWidth={2} />
        </Pressable>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    borderWidth: 1,
    borderLeftWidth: 4,
    borderRadius: radii.md,
    padding: spacing.lg,
    flexDirection: 'row',
    alignItems: 'flex-start',
    gap: spacing.md,
  },
  alert: { flex: 1, gap: spacing.xs },
  title: { fontFamily: fontFamily.bold, fontSize: fontSizes.body },
  message: { fontFamily: fontFamily.regular, fontSize: fontSizes.body },
  dismiss: {
    minWidth: touchTarget,
    minHeight: touchTarget,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
