import { StyleSheet, Text, View } from 'react-native';
import type { ReactNode } from 'react';
import type { StyleProp, TextStyle, ViewStyle } from 'react-native';

import { fontFamily, fontSizes, spacing, useTheme } from '@/theme';

export interface HeaderProps {
  title: string;
  subtitle?: string;
  /** Small uppercase label shown above the title, e.g. "Zeloa / Rotinas". */
  eyebrow?: string;
  left?: ReactNode;
  right?: ReactNode;
  accessibilityLabel?: string;
  style?: StyleProp<ViewStyle>;
  titleStyle?: StyleProp<TextStyle>;
}

export function Header({
  title,
  subtitle,
  eyebrow,
  left,
  right,
  accessibilityLabel,
  style,
  titleStyle,
}: HeaderProps) {
  const { colors } = useTheme();

  return (
    <View style={[styles.container, style]}>
      {left}
      <View style={styles.text}>
        {eyebrow ? (
          <Text style={[styles.eyebrow, { color: colors.textMuted }]}>{eyebrow}</Text>
        ) : null}
        <Text
          accessibilityRole="header"
          accessibilityLabel={accessibilityLabel ?? title}
          style={[styles.title, { color: colors.text }, titleStyle]}
        >
          {title}
        </Text>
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
  eyebrow: {
    fontFamily: fontFamily.bold,
    fontSize: fontSizes.eyebrow,
    letterSpacing: 2,
    textTransform: 'uppercase',
  },
  title: {
    fontFamily: fontFamily.display,
    fontSize: fontSizes.display,
    letterSpacing: -0.3,
  },
  subtitle: { fontFamily: fontFamily.regular, fontSize: fontSizes.body },
});
