import { StyleSheet, Text, View } from 'react-native';
import type { ReactNode } from 'react';
import type { StyleProp, TextStyle, ViewStyle } from 'react-native';

import { fontFamily, fontSizes, spacing, useTheme } from '@/theme';

export interface HeaderProps {
  title: string;
  subtitle?: string;
  left?: ReactNode;
  right?: ReactNode;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
  titleStyle?: StyleProp<TextStyle>;
}

export function Header({
  title,
  subtitle,
  left,
  right,
  accessibilityLabel,
  style,
  titleStyle,
}: HeaderProps) {
  const { colors } = useTheme();

  return (
    <View
      accessible={left === undefined && right === undefined}
      accessibilityRole="header"
      accessibilityLabel={accessibilityLabel ?? title}
      style={[styles.container, style]}
    >
      {left}
      <View style={styles.text}>
        <Text style={[styles.title, { color: colors.text }, titleStyle]}>{title}</Text>
        {subtitle ? (
          <Text style={[styles.subtitle, { color: colors.textMuted }]}>{subtitle}</Text>
        ) : null}
      </View>
      {right}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    paddingVertical: spacing.lg,
  },
  text: { flex: 1, gap: spacing.xs },
  title: { fontFamily: fontFamily.bold, fontSize: fontSizes.title },
  subtitle: { fontFamily: fontFamily.regular, fontSize: fontSizes.body },
});
