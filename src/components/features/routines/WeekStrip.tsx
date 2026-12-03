import { Pressable, StyleSheet, Text, View } from 'react-native';

import { ChevronLeftIcon, ChevronRightIcon } from '@/components/icons';
import { strings } from '@/i18n/pt-BR';
import { fontFamily, fontSizes, radii, spacing, useTheme } from '@/theme';
import {
  dayNumber,
  formatMonthYear,
  parseLocalDateKey,
  toLocalDateKey,
  weekdayShort,
  weekDates,
} from '@/utils/date';

export interface WeekStripProps {
  /** Monday of the displayed week. */
  weekStart: Date;
  /** Selected day as `YYYY-MM-DD`. */
  selectedKey: string;
  /** Today as `YYYY-MM-DD`. */
  todayKey: string;
  /** Days that already have at least one completion. */
  doneKeys: ReadonlySet<string>;
  onSelect: (dateKey: string) => void;
  onShiftWeek: (delta: -1 | 1) => void;
}

export function WeekStrip({
  weekStart,
  selectedKey,
  todayKey,
  doneKeys,
  onSelect,
  onShiftWeek,
}: WeekStripProps) {
  const { colors } = useTheme();
  const t = strings.rotinas;

  return (
    <View style={styles.container}>
      <View style={styles.monthRow}>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t.weekPrevious}
          hitSlop={8}
          onPress={() => onShiftWeek(-1)}
          style={styles.chevron}
          testID="week-previous"
        >
          <ChevronLeftIcon color={colors.primary} size={20} />
        </Pressable>
        <Text style={[styles.month, { color: colors.text }]}>
          {formatMonthYear(parseLocalDateKey(selectedKey))}
        </Text>
        <Pressable
          accessibilityRole="button"
          accessibilityLabel={t.weekNext}
          hitSlop={8}
          onPress={() => onShiftWeek(1)}
          style={styles.chevron}
          testID="week-next"
        >
          <ChevronRightIcon color={colors.primary} size={20} />
        </Pressable>
      </View>

      <View style={styles.grid}>
        {weekDates(weekStart).map((date) => {
          const key = toLocalDateKey(date);
          const isSelected = key === selectedKey;
          const isToday = key === todayKey;
          const isDone = doneKeys.has(key);
          const pillColor = isSelected
            ? colors.primary
            : isToday
              ? colors.primarySoft
              : 'transparent';

          return (
            <Pressable
              key={key}
              accessibilityRole="button"
              accessibilityLabel={`${t.selectDay} ${dayNumber(date)}`}
              accessibilityState={{ selected: isSelected }}
              onPress={() => onSelect(key)}
              style={styles.day}
              testID={`day-${key}`}
            >
              <Text style={[styles.weekday, { color: colors.textMuted }]}>
                {weekdayShort(date)}
              </Text>
              <View style={[styles.pill, { backgroundColor: pillColor }]}>
                <Text
                  style={[
                    styles.number,
                    {
                      color: isSelected ? colors.onPrimary : colors.text,
                    },
                  ]}
                >
                  {dayNumber(date)}
                </Text>
              </View>
              <View
                style={[
                  styles.dot,
                  { backgroundColor: isDone ? colors.success : 'transparent' },
                ]}
              />
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: spacing.sm },
  monthRow: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  chevron: { padding: spacing.xs },
  month: {
    fontFamily: fontFamily.bold,
    fontSize: fontSizes.body,
  },
  grid: { flexDirection: 'row', justifyContent: 'space-between' },
  day: { alignItems: 'center', gap: spacing.xs, flex: 1 },
  weekday: {
    fontFamily: fontFamily.bold,
    fontSize: 10,
    letterSpacing: 0.6,
  },
  pill: {
    minWidth: 34,
    paddingHorizontal: spacing.sm,
    paddingVertical: 5,
    borderRadius: radii.pill,
    alignItems: 'center',
  },
  number: {
    fontFamily: fontFamily.bold,
    fontSize: fontSizes.body,
  },
  dot: { width: 5, height: 5, borderRadius: 3 },
});
