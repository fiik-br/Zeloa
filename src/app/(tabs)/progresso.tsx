import { useState } from 'react';
import { ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ChartIcon, FlameIcon } from '@/components/icons';
import { Button, EmptyState, Header } from '@/components/ui';
import { HeatmapCalendar } from '@/components/features/progress/HeatmapCalendar';
import { PeriodSelector } from '@/components/features/progress/PeriodSelector';
import { TypeBreakdown } from '@/components/features/progress/TypeBreakdown';
import { useProgress, type ProgressPeriod } from '@/hooks/use-progress';
import { strings } from '@/i18n/pt-BR';
import { fontFamily, fontSizes, radii, spacing, useTheme } from '@/theme';

export default function ProgressoScreen() {
  const { colors } = useTheme();
  const [period, setPeriod] = useState<ProgressPeriod>(30);
  const { loading, error, days, summary, byType, streak, reload } = useProgress(period);
  const t = strings.progresso;

  const hasData = days.some((day) => day.scheduled > 0 || day.done > 0);
  const rateLabel = summary.avgRate === null ? '—' : `${Math.round(summary.avgRate * 100)}%`;

  return (
    <SafeAreaView
      edges={['top', 'left', 'right']}
      style={[styles.safeArea, { backgroundColor: colors.background }]}
    >
      <ScrollView contentContainerStyle={styles.content} style={styles.screen}>
        <Header eyebrow={strings.eyebrow} title={strings.tabs.progresso} />
        <PeriodSelector value={period} onChange={setPeriod} />

        {loading ? (
          <Text style={{ color: colors.textMuted }}>{strings.common.loading}</Text>
        ) : error ? (
          <View style={styles.section}>
            <Text style={{ color: colors.errorText }}>{error}</Text>
            <Button label={strings.common.retry} variant="outline" onPress={() => void reload()} />
          </View>
        ) : !hasData ? (
          <EmptyState
            icon={<ChartIcon color={colors.primary} size={44} />}
            title={t.emptyTitle}
            description={t.emptyDescription}
          />
        ) : (
          <>
            <View style={styles.cardsRow}>
              <View
                style={[
                  styles.streakCard,
                  { backgroundColor: colors.primarySoft, borderColor: colors.border },
                ]}
              >
                <View style={styles.streakIconChip}>
                  <FlameIcon color={colors.primary} size={22} />
                </View>
                <Text
                  accessibilityRole="header"
                  style={[styles.streakNumber, { color: colors.primary }]}
                >
                  {streak.current}
                </Text>
                <Text style={[styles.streakCaption, { color: colors.text }]}>
                  {t.streakCurrent}
                </Text>
                <Text style={[styles.streakBest, { color: colors.textMuted }]}>
                  {t.streakBest.replace('{count}', String(streak.best))}
                </Text>
              </View>

              <View
                style={[
                  styles.summaryCard,
                  { backgroundColor: colors.surface, borderColor: colors.border },
                ]}
              >
                <Text style={[styles.rateLabel, { color: colors.textMuted }]}>{t.avgRate}</Text>
                <Text style={[styles.rateValue, { color: colors.text }]}>{rateLabel}</Text>
                <View style={styles.summaryRows}>
                  <View style={styles.summaryRow}>
                    <Text style={[styles.summaryLabel, { color: colors.textMuted }]}>
                      {t.activeDays}
                    </Text>
                    <Text style={[styles.summaryValue, { color: colors.text }]}>
                      {summary.activeDays}
                    </Text>
                  </View>
                  <View style={styles.summaryRow}>
                    <Text style={[styles.summaryLabel, { color: colors.textMuted }]}>
                      {t.completeDays}
                    </Text>
                    <Text style={[styles.summaryValue, { color: colors.text }]}>
                      {summary.completeDays}
                    </Text>
                  </View>
                </View>
              </View>
            </View>

            <View
              style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}
            >
              <Text style={[styles.cardTitle, { color: colors.text }]}>{t.consistency}</Text>
              <HeatmapCalendar days={days} />
            </View>

            <View
              style={[styles.card, { backgroundColor: colors.surface, borderColor: colors.border }]}
            >
              <Text style={[styles.cardTitle, { color: colors.text }]}>{t.byType}</Text>
              <TypeBreakdown byType={byType} />
            </View>
          </>
        )}
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  screen: { flex: 1 },
  content: {
    flexGrow: 1,
    paddingHorizontal: spacing.xl,
    paddingBottom: spacing.xl,
    gap: spacing.lg,
  },
  section: { gap: spacing.sm },
  cardsRow: { flexDirection: 'row', gap: spacing.md },
  streakCard: {
    flex: 1,
    borderRadius: radii.xl,
    borderWidth: 1,
    padding: spacing.lg,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.xs,
  },
  streakIconChip: {
    width: 40,
    height: 40,
    borderRadius: radii.md,
    alignItems: 'center',
    justifyContent: 'center',
  },
  streakNumber: {
    fontFamily: fontFamily.display,
    fontSize: fontSizes.displayLarge,
    lineHeight: 40,
  },
  streakCaption: { fontFamily: fontFamily.semibold, fontSize: fontSizes.caption },
  streakBest: { fontFamily: fontFamily.regular, fontSize: fontSizes.caption },
  summaryCard: {
    flex: 1,
    borderRadius: radii.xl,
    borderWidth: 1,
    padding: spacing.lg,
    justifyContent: 'center',
    gap: spacing.sm,
  },
  rateLabel: { fontFamily: fontFamily.semibold, fontSize: fontSizes.caption },
  rateValue: { fontFamily: fontFamily.display, fontSize: fontSizes.display, lineHeight: 34 },
  summaryRows: { gap: spacing.xs },
  summaryRow: { flexDirection: 'row', justifyContent: 'space-between', gap: spacing.md },
  summaryLabel: { fontFamily: fontFamily.regular, fontSize: fontSizes.caption },
  summaryValue: { fontFamily: fontFamily.bold, fontSize: fontSizes.caption },
  card: {
    borderRadius: radii.xl,
    borderWidth: 1,
    padding: spacing.lg,
    gap: spacing.md,
  },
  cardTitle: { fontFamily: fontFamily.bold, fontSize: fontSizes.title },
});
