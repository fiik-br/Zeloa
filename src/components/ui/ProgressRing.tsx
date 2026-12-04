import { StyleSheet, Text, View } from 'react-native';
import Svg, { Circle } from 'react-native-svg';
import type { StyleProp, ViewStyle } from 'react-native';

import { strings } from '@/i18n/pt-BR';
import { fontFamily, fontSizes, useTheme } from '@/theme';

export interface ProgressRingProps {
  progress: number;
  size?: number;
  strokeWidth?: number;
  color?: string;
  trackColor?: string;
  accessibilityLabel?: string;
  valueLabel?: string;
  /** Cor do texto central (ex.: branco sobre o hero gradiente). */
  textColor?: string;
  style?: StyleProp<ViewStyle>;
}

export function ProgressRing({
  progress,
  size = 72,
  strokeWidth = 8,
  color,
  trackColor,
  accessibilityLabel = strings.progress.label,
  valueLabel,
  textColor,
  style,
}: ProgressRingProps) {
  const { colors } = useTheme();
  const clampedProgress = clampProgress(progress);
  const radius = (size - strokeWidth) / 2;
  const circumference = 2 * Math.PI * radius;
  const percent = Math.round(clampedProgress * 100);

  return (
    <View
      accessible
      accessibilityRole="progressbar"
      accessibilityLabel={accessibilityLabel}
      accessibilityValue={{ min: 0, max: 100, now: percent }}
      style={[styles.container, { width: size, height: size }, style]}
    >
      <Svg width={size} height={size} viewBox={`0 0 ${size} ${size}`}>
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={trackColor ?? colors.progressTrack}
          strokeWidth={strokeWidth}
          fill="none"
        />
        <Circle
          cx={size / 2}
          cy={size / 2}
          r={radius}
          stroke={color ?? colors.primary}
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          strokeDasharray={`${circumference} ${circumference}`}
          strokeDashoffset={circumference * (1 - clampedProgress)}
          fill="none"
          rotation="-90"
          origin={`${size / 2}, ${size / 2}`}
        />
      </Svg>
      <Text
        style={[styles.value, { color: textColor ?? colors.text }]}
        accessibilityElementsHidden
        importantForAccessibility="no-hide-descendants"
      >
        {valueLabel ?? `${percent}%`}
      </Text>
    </View>
  );
}

export function clampProgress(progress: number): number {
  if (!Number.isFinite(progress)) return 0;
  return Math.min(1, Math.max(0, progress));
}

const styles = StyleSheet.create({
  container: { alignItems: 'center', justifyContent: 'center' },
  value: {
    position: 'absolute',
    fontFamily: fontFamily.bold,
    fontSize: fontSizes.caption,
    textAlign: 'center',
  },
});
