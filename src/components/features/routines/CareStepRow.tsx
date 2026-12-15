import { Pressable, StyleSheet, Text, View } from 'react-native';

import { AppIcon, CheckIcon, type AppIconKey } from '@/components/icons';
import { strings } from '@/i18n/pt-BR';
import { fontFamily, fontSizes, radii, spacing, touchTarget, useTheme } from '@/theme';

import { StepWaitTimer } from './StepWaitTimer';

export interface CareStepRowProps {
  icon: AppIconKey;
  /** Cor suave do chip (fundo do ícone). */
  soft: string;
  /** Tom profundo do ícone. */
  deep: string;
  title: string;
  meta: string;
  /** Texto de apoio opcional (instrução do cuidado). */
  instruction?: string;
  /** Espera entre etapas em segundos; omitido ou 0 esconde o timer. */
  waitSeconds?: number;
  done: boolean;
  disabled?: boolean;
  /** Identificador estável do item (testes e acessibilidade). */
  testID?: string;
  onToggle: () => void;
}

export function CareStepRow({
  icon,
  soft,
  deep,
  title,
  meta,
  instruction,
  waitSeconds,
  done,
  disabled = false,
  testID,
  onToggle,
}: CareStepRowProps) {
  const { colors } = useTheme();
  // Linha inteira é um único elemento acessível: expõe todo o conteúdo visível.
  const a11yLabel = [title, meta, instruction].filter(Boolean).join('. ');

  return (
    <View>
      <Pressable
        accessibilityRole="checkbox"
        accessibilityLabel={a11yLabel}
        accessibilityHint={done ? strings.common.undoDone : strings.common.markDone}
        accessibilityState={{ checked: done, disabled }}
        disabled={disabled}
        onPress={onToggle}
        style={({ pressed }) => [
          styles.container,
          {
            backgroundColor: colors.surface,
            borderColor: colors.border,
            opacity: disabled ? 0.55 : 1,
          },
          pressed ? styles.pressed : null,
        ]}
        testID={testID}
      >
        <View
          style={[styles.chip, { backgroundColor: soft }]}
          testID={testID ? `${testID}-chip` : undefined}
        >
          <AppIcon name={icon} color={deep} size={20} />
        </View>
        <View style={styles.text}>
          <Text numberOfLines={2} style={[styles.title, { color: colors.text }]}>
            {title}
          </Text>
          <Text numberOfLines={1} style={[styles.meta, { color: colors.textMuted }]}>
            {meta}
          </Text>
          {instruction ? (
            <Text style={[styles.instruction, { color: colors.textMuted }]}>{instruction}</Text>
          ) : null}
        </View>
        <View
          style={[
            styles.check,
            {
              borderColor: done ? colors.primary : colors.borderStrong,
              backgroundColor: done ? colors.primary : 'transparent',
            },
          ]}
        >
          {done ? <CheckIcon color={colors.onPrimary} size={14} strokeWidth={2.4} /> : null}
        </View>
      </Pressable>
      {waitSeconds && waitSeconds > 0 ? (
        <StepWaitTimer seconds={waitSeconds} done={done} disabled={disabled} testID={testID} />
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  container: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    borderRadius: radii.lg,
    borderWidth: 1,
    padding: spacing.md,
    minHeight: touchTarget,
  },
  pressed: { opacity: 0.85 },
  chip: {
    width: 42,
    height: 42,
    borderRadius: radii.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  text: { flex: 1, gap: 2 },
  title: {
    fontFamily: fontFamily.bold,
    fontSize: fontSizes.body,
  },
  meta: {
    fontFamily: fontFamily.regular,
    fontSize: fontSizes.caption,
  },
  instruction: {
    fontFamily: fontFamily.regular,
    fontSize: fontSizes.caption,
  },
  check: {
    width: 26,
    height: 26,
    borderRadius: radii.pill,
    borderWidth: 1.6,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
