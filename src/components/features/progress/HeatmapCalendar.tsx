import { ScrollView, StyleSheet, Text, View } from 'react-native';

import type { ProgressDay } from '@/utils/progress';
import { buildHeatmapColumns } from '@/utils/progress';
import { strings } from '@/i18n/pt-BR';
import { fontFamily, fontSizes, radii, spacing, useTheme } from '@/theme';

export interface HeatmapCalendarProps {
  days: ProgressDay[];
}

const CELL = 18;
const GAP = 4;

/** Índices em `strings.rotinas.days` para a semana começa na segunda-feira. */
const WEEKDAY_ORDER = [1, 2, 3, 4, 5, 6, 0];

export function HeatmapCalendar({ days }: HeatmapCalendarProps) {
  const { colors } = useTheme();
  const t = strings.rotinas.days;
  const columns = buildHeatmapColumns(days);

  const LEVEL_COLORS = [colors.primarySoft, colors.secondary, colors.primary];

  const legendSteps = [colors.surfaceMuted, colors.primarySoft, colors.secondary, colors.primary];

  return (
    <ScrollView horizontal showsHorizontalScrollIndicator={false}>
      <View>
        <View style={styles.row}>
          <View style={styles.weekdayColumn}>
            {WEEKDAY_ORDER.map((dayIndex) => (
              <Text key={dayIndex} style={[styles.weekday, { color: colors.textMuted }]}>
                {t[dayIndex]}
              </Text>
            ))}
          </View>
          <View style={styles.grid}>
            {columns.map((column, columnIndex) => (
              <View key={columnIndex} style={styles.column}>
                {column.map((cell, rowIndex) =>
                  cell === null ? (
                    <View key={rowIndex} style={styles.cell} />
                  ) : (
                    <View
                      key={`${cell.dateKey}-${rowIndex}`}
                      accessibilityLabel={cell.dateKey}
                      style={[
                        styles.cell,
                        {
                          backgroundColor:
                            cell.level === 0 ? colors.surfaceMuted : LEVEL_COLORS[cell.level - 1],
                        },
                      ]}
                      testID={`heatmap-cell-${cell.dateKey}`}
                    />
                  ),
                )}
              </View>
            ))}
          </View>
        </View>
        <View style={styles.legend}>
          <Text style={[styles.legendLabel, { color: colors.textMuted }]}>
            {strings.progresso.less}
          </Text>
          {legendSteps.map((color, index) => (
            <View
              key={index}
              style={[styles.cell, { backgroundColor: color, width: 14, height: 14 }]}
            />
          ))}
          <Text style={[styles.legendLabel, { color: colors.textMuted }]}>
            {strings.progresso.more}
          </Text>
        </View>
      </View>
    </ScrollView>
  );
}

const styles = StyleSheet.create({
  row: { flexDirection: 'row', gap: spacing.xs },
  weekdayColumn: { gap: GAP, paddingTop: 2 },
  weekday: {
    height: CELL,
    fontFamily: fontFamily.semibold,
    fontSize: fontSizes.eyebrow,
    textAlignVertical: 'center',
    textAlign: 'right',
    width: 28,
  },
  grid: { flexDirection: 'row', gap: GAP },
  column: { gap: GAP },
  legend: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    marginTop: spacing.md,
    paddingLeft: 34,
  },
  legendLabel: { fontFamily: fontFamily.regular, fontSize: fontSizes.eyebrow },
  cell: {
    width: CELL,
    height: CELL,
    borderRadius: radii.sm / 2,
  },
});
