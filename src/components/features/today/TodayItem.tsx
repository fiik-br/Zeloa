import { StyleSheet, Text, View } from 'react-native';

import { Card } from '@/components/ui';
import { CompletionToggle } from '@/components/features/today/CompletionToggle';
import { strings } from '@/i18n/pt-BR';
import { spacing, useTheme } from '@/theme';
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

export interface TodayItemProps {
  item: TodayItemData;
  onToggle: (item: TodayItemData) => void;
}

export function TodayItem({ item, onToggle }: TodayItemProps) {
  const { colors } = useTheme();
  return (
    <Card style={styles.card}>
      <View style={styles.row}>
        <CompletionToggle label={item.title} done={item.done} onToggle={() => onToggle(item)} />
      </View>
      {item.instruction ? (
        <Text style={{ color: colors.textMuted }}>{item.instruction}</Text>
      ) : null}
      <View style={styles.meta}>
        <Text style={{ color: colors.textMuted }}>{timeLabel(item)}</Text>
        {item.waitSeconds ? (
          <Text style={{ color: colors.textMuted }}>{` · ${formatWait(item.waitSeconds)}`}</Text>
        ) : null}
        {item.kind === 'routine_step' ? (
          <Text style={{ color: colors.textMuted }}>{` · ${strings.rotinas.title}`}</Text>
        ) : null}
        {item.kind === 'habit' ? (
          <Text style={{ color: colors.textMuted }}>{` · ${strings.habitos.title}`}</Text>
        ) : null}
      </View>
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.sm },
  row: { flexDirection: 'row', alignItems: 'center' },
  meta: { flexDirection: 'row', flexWrap: 'wrap' },
});
