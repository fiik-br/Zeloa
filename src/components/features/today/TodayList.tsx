import { StyleSheet, View } from 'react-native';

import { SparklesIcon } from '@/components/icons';
import { EmptyState } from '@/components/ui';
import { TodayItem } from '@/components/features/today/TodayItem';
import { strings } from '@/i18n/pt-BR';
import { spacing, useTheme } from '@/theme';
import type { TodayItem as TodayItemData } from '@/utils/routine';

export interface TodayListProps {
  items: TodayItemData[];
  onToggle: (item: TodayItemData) => void;
}

export function TodayList({ items, onToggle }: TodayListProps) {
  const { colors } = useTheme();
  if (items.length === 0) {
    return (
      <EmptyState
        icon={<SparklesIcon color={colors.primary} size={40} />}
        title={strings.hoje.empty}
      />
    );
  }
  return (
    <View style={styles.container}>
      {items.map((item) => (
        <TodayItem key={`${item.sourceType}:${item.sourceId}`} item={item} onToggle={onToggle} />
      ))}
    </View>
  );
}

const styles = StyleSheet.create({ container: { gap: spacing.md } });
