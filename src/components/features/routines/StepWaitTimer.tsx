import { Pressable, StyleSheet, Text, View } from 'react-native';

import { useWaitTimer } from '@/hooks/use-wait-timer';
import { strings } from '@/i18n/pt-BR';
import { fontFamily, fontSizes, radii, spacing, useTheme } from '@/theme';

export interface StepWaitTimerProps {
  seconds: number;
  done: boolean;
  disabled?: boolean;
  testID?: string;
}

function formatSeconds(totalSeconds: number): string {
  const minutes = Math.floor(totalSeconds / 60);
  const seconds = totalSeconds % 60;
  if (minutes === 0) return `${seconds}s`;
  if (seconds === 0) return `${minutes} min`;
  return `${minutes}:${String(seconds).padStart(2, '0')}`;
}

/**
 * Espera entre etapas (`waitSeconds`): botão para iniciar, contagem
 * regressiva enquanto roda e selo "concluído" ao terminar.
 */
export function StepWaitTimer({ seconds, done, disabled = false, testID }: StepWaitTimerProps) {
  const { colors } = useTheme();
  const timer = useWaitTimer(seconds);

  if (seconds <= 0) return null;

  const label = timer.running
    ? strings.produtos.timerRunning.replace('{time}', formatSeconds(timer.remaining))
    : timer.finished
      ? strings.produtos.timerDone
      : strings.produtos.timerStart.replace('{time}', formatSeconds(seconds));

  return (
    <View style={styles.row}>
      <Pressable
        accessibilityRole="button"
        accessibilityLabel={label}
        accessibilityState={{ disabled: disabled || done, busy: timer.running }}
        disabled={disabled || done || timer.running}
        onPress={timer.start}
        style={[
          styles.chip,
          {
            backgroundColor: timer.finished ? colors.successSoft : colors.primarySoft,
            borderColor: timer.finished ? colors.successText : colors.border,
          },
        ]}
        testID={testID ? `${testID}-wait` : undefined}
      >
        <Text
          style={[
            styles.chipLabel,
            { color: timer.finished ? colors.successText : colors.primary },
          ]}
        >
          {label}
        </Text>
      </Pressable>
      {timer.running ? (
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={strings.produtos.timerCancel}
          onPress={timer.cancel}
          style={styles.cancelChip}
          testID={testID ? `${testID}-wait-cancel` : undefined}
        >
          <Text style={[styles.chipLabel, { color: colors.errorText }]}>
            {strings.produtos.timerCancel}
          </Text>
        </Pressable>
      ) : null}
      {done && !timer.running && !timer.finished ? (
        <Text style={[styles.doneHint, { color: colors.textMuted }]}>
          {strings.produtos.timerDone}
        </Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', alignItems: 'center', gap: spacing.sm, paddingLeft: spacing.xs },
  chip: {
    borderWidth: 1,
    borderRadius: radii.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.xs,
  },
  cancelChip: { paddingVertical: spacing.xs },
  chipLabel: { fontFamily: fontFamily.semibold, fontSize: fontSizes.caption },
  doneHint: { fontFamily: fontFamily.regular, fontSize: fontSizes.caption },
});
