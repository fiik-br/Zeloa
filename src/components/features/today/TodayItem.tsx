import { StyleSheet, Text, View } from 'react-native';

import { CareStepRow } from '@/components/features/routines/CareStepRow';
import { strings } from '@/i18n/pt-BR';
import { fontFamily, fontSizes, spacing, useTheme, type ThemeColors } from '@/theme';
import type { TodayItem as TodayItemData } from '@/utils/routine';

function formatWait(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${String(s).padStart(2, '0')}`;
}

function timeLabel(item: TodayItemData): string {
  const t = strings.tarefas;
  switch (item.timeOfDay) {
    case 'morning':
      return t.todMorning;
    case 'afternoon':
      return t.todAfternoon;
    case 'night':
      return t.todNight;
    default:
      return t.todAny;
  }
}

function kindLabel(item: TodayItemData): string {
  if (item.kind === 'routine_step') return strings.rotinas.title;
  if (item.kind === 'habit') return strings.habitos.title;
  return strings.tarefas.title;
}

function kindStyle(
  item: TodayItemData,
  colors: ThemeColors,
): {
  icon: 'sparkles' | 'heart' | 'check-square';
  soft: string;
  deep: string;
} {
  if (item.kind === 'routine_step') {
    return { icon: 'sparkles', soft: colors.primarySoft, deep: colors.primary };
  }
  if (item.kind === 'habit') {
    return { icon: 'heart', soft: colors.successSoft, deep: colors.successText };
  }
  return { icon: 'check-square', soft: colors.surfaceMuted, deep: colors.textMuted };
}

export interface TodayItemProps {
  item: TodayItemData;
  onToggle: (item: TodayItemData) => void;
}

export function TodayItem({ item, onToggle }: TodayItemProps) {
  const { colors } = useTheme();
  const style = kindStyle(item, colors);
  const metaParts = [timeLabel(item)];
  if (item.waitSeconds) metaParts.push(formatWait(item.waitSeconds));
  metaParts.push(kindLabel(item));

  return (
    <View style={styles.wrapper}>
      <CareStepRow
        icon={style.icon}
        soft={style.soft}
        deep={style.deep}
        title={item.title}
        meta={metaParts.join(' · ')}
        done={item.done}
        onToggle={() => onToggle(item)}
      />
      {item.instruction ? (
        <Text style={[styles.instruction, { color: colors.textMuted }]}>{item.instruction}</Text>
      ) : null}
    </View>
  );
}

const styles = StyleSheet.create({
  wrapper: { gap: spacing.xs },
  instruction: {
    fontFamily: fontFamily.regular,
    fontSize: fontSizes.caption,
    paddingHorizontal: spacing.sm,
  },
});
