import { LinearGradient } from 'expo-linear-gradient';
import { router, useLocalSearchParams } from 'expo-router';
import { Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ArrowLeftIcon, PencilIcon, PlusIcon, SparklesIcon } from '@/components/icons';
import { CareStepRow } from '@/components/features/routines/CareStepRow';
import { WeekStrip } from '@/components/features/routines/WeekStrip';
import { ProgressRing } from '@/components/ui';
import { getAccentStyle } from '@/content/routine-style';
import { useRoutineArea } from '@/hooks/use-routine-area';
import { strings } from '@/i18n/pt-BR';
import { fontFamily, fontSizes, gradients, radii, spacing, useTheme } from '@/theme';
import { formatDayMonth, parseLocalDateKey } from '@/utils/date';

export default function RoutineAreaScreen() {
  const { colors } = useTheme();
  const { id } = useLocalSearchParams<{ id: string }>();
  const area = useRoutineArea(id);
  const t = strings.rotinas.area;
  const routine = area.routine;

  if (area.loading) {
    return (
      <SafeAreaView
        edges={['top', 'left', 'right']}
        style={[styles.safeArea, { backgroundColor: colors.background }]}
      >
        <View style={styles.centered}>
          <Text style={{ color: colors.textMuted }}>{strings.common.loading}</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (area.error || !routine) {
    return (
      <SafeAreaView
        edges={['top', 'left', 'right']}
        style={[styles.safeArea, { backgroundColor: colors.background }]}
      >
        <View style={styles.centered}>
          <Text style={{ color: colors.errorText }}>{area.error ?? strings.rotinas.loadError}</Text>
        </View>
      </SafeAreaView>
    );
  }

  const accent = getAccentStyle(routine.accent);
  const kind = routine.kind === 'skin' ? strings.rotinas.kindSkin : strings.rotinas.kindHair;
  const period =
    routine.period === 'morning'
      ? strings.rotinas.periodMorning
      : routine.period === 'night'
        ? strings.rotinas.periodNight
        : strings.rotinas.periodWeekly;
  const isToday = area.selectedKey === area.todayKey;
  const title = isToday ? t.titleToday : formatDayMonth(parseLocalDateKey(area.selectedKey));
  const percent = area.progress.total > 0 ? area.progress.done / area.progress.total : 0;
  const disabled = area.isFuture || area.paused || !area.isScheduled;

  return (
    <SafeAreaView
      edges={['top', 'left', 'right']}
      style={[styles.safeArea, { backgroundColor: colors.background }]}
    >
      <ScrollView contentContainerStyle={styles.content} style={styles.screen}>
        <View style={styles.topBar}>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t.back}
            hitSlop={8}
            onPress={() => router.back()}
            style={[
              styles.iconButton,
              { borderColor: colors.border, backgroundColor: colors.surface },
            ]}
            testID="area-back"
          >
            <ArrowLeftIcon color={colors.primary} size={20} />
          </Pressable>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t.edit}
            hitSlop={8}
            onPress={() => router.push(`/routine/${routine.id}/edit`)}
            style={[
              styles.iconButton,
              { borderColor: colors.border, backgroundColor: colors.surface },
            ]}
            testID="area-edit"
          >
            <PencilIcon color={colors.primary} size={18} />
          </Pressable>
        </View>

        <View style={styles.heading}>
          <Text style={[styles.eyebrow, { color: colors.textMuted }]}>
            {`${routine.name} · ${kind} · ${period}`}
          </Text>
          <Text accessibilityRole="header" style={[styles.title, { color: colors.text }]}>
            {title}
          </Text>
        </View>

        <WeekStrip
          weekStart={area.weekStart}
          selectedKey={area.selectedKey}
          todayKey={area.todayKey}
          doneKeys={area.doneKeys}
          onSelect={area.selectDay}
          onShiftWeek={area.shiftWeekBy}
        />

        {area.paused ? (
          <View style={[styles.banner, { backgroundColor: colors.primarySoft }]}>
            <Text style={[styles.bannerTitle, { color: colors.primary }]}>{t.pausedTitle}</Text>
            <Text style={[styles.bannerBody, { color: colors.textMuted }]}>{t.pausedBody}</Text>
          </View>
        ) : null}

        <LinearGradient
          colors={gradients.hero}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.hero}
        >
          <View style={styles.heroText}>
            <Text style={styles.heroEyebrow}>{t.progressEyebrow}</Text>
            <Text style={styles.heroTitle}>{t.heroTitle}</Text>
            <Text style={styles.heroSubtitle}>
              {`${area.progress.done} de ${area.progress.total} ${t.completed}`}
            </Text>
            {percent >= 1 && area.progress.total > 0 ? (
              <View style={styles.completeBadge}>
                <SparklesIcon color="#241130" size={14} />
                <Text style={styles.completeLabel}>{t.complete}</Text>
              </View>
            ) : null}
          </View>
          <ProgressRing
            progress={percent}
            size={92}
            strokeWidth={9}
            color="#D9B8FF"
            trackColor="rgba(255, 255, 255, 0.25)"
            textColor="#FFFFFF"
            accessibilityLabel={t.progressEyebrow}
          />
        </LinearGradient>

        <View style={styles.sectionHeader}>
          <Text style={[styles.sectionTitle, { color: colors.text }]}>{t.careList}</Text>
          <Pressable
            accessibilityRole="button"
            accessibilityLabel={t.addCare}
            onPress={() => router.push(`/routine/${routine.id}/edit`)}
            style={[styles.pill, { backgroundColor: colors.primarySoft }]}
            testID="area-add-care"
          >
            <PlusIcon color={colors.primary} size={14} />
            <Text style={[styles.pillLabel, { color: colors.primary }]}>{t.addCare}</Text>
          </Pressable>
        </View>

        {!area.isScheduled ? (
          <Text style={[styles.notice, { color: colors.textMuted }]}>{t.notScheduled}</Text>
        ) : null}

        {area.steps.length === 0 ? (
          <Text style={[styles.notice, { color: colors.textMuted }]}>{t.noSteps}</Text>
        ) : null}

        <View style={styles.list}>
          {area.steps.map((step, index) => (
            <CareStepRow
              key={step.id}
              icon={routine.icon}
              soft={accent.soft}
              deep={accent.deep}
              title={step.title}
              meta={`${kind} · ${t.stepMeta} ${index + 1}`}
              instruction={step.instruction || undefined}
              waitSeconds={step.waitSeconds}
              done={area.doneStepIds.has(step.id)}
              disabled={disabled}
              testID={`care-check-${step.id}`}
              onToggle={() => void area.toggleStep(step.id)}
            />
          ))}
        </View>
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
    paddingBottom: spacing.xxl,
    gap: spacing.lg,
  },
  centered: { flex: 1, alignItems: 'center', justifyContent: 'center' },
  topBar: { flexDirection: 'row', justifyContent: 'space-between', paddingTop: spacing.sm },
  iconButton: {
    width: 44,
    height: 44,
    borderRadius: radii.pill,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  heading: { gap: spacing.xs },
  eyebrow: {
    fontFamily: fontFamily.bold,
    fontSize: fontSizes.eyebrow,
    letterSpacing: 1.6,
    textTransform: 'uppercase',
  },
  title: {
    fontFamily: fontFamily.display,
    fontSize: fontSizes.display,
    letterSpacing: -0.3,
  },
  banner: {
    borderRadius: radii.lg,
    padding: spacing.md,
    gap: spacing.xs,
  },
  bannerTitle: {
    fontFamily: fontFamily.bold,
    fontSize: fontSizes.body,
  },
  bannerBody: {
    fontFamily: fontFamily.regular,
    fontSize: fontSizes.caption,
  },
  hero: {
    borderRadius: radii.xl,
    padding: spacing.lg,
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
  },
  heroText: { flex: 1, gap: 2 },
  heroEyebrow: {
    fontFamily: fontFamily.bold,
    fontSize: fontSizes.eyebrow,
    letterSpacing: 2,
    textTransform: 'uppercase',
    color: '#D9BFF0',
  },
  heroTitle: {
    fontFamily: fontFamily.display,
    fontSize: 24,
    lineHeight: 28,
    color: '#FBF7FE',
  },
  heroSubtitle: {
    fontFamily: fontFamily.regular,
    fontSize: fontSizes.caption,
    color: '#D9CCE8',
  },
  completeBadge: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    alignSelf: 'flex-start',
    backgroundColor: '#F3E7FF',
    borderRadius: radii.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: 4,
    marginTop: spacing.sm,
  },
  completeLabel: {
    fontFamily: fontFamily.bold,
    fontSize: fontSizes.caption,
    color: '#241130',
  },
  sectionHeader: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  sectionTitle: {
    fontFamily: fontFamily.display,
    fontSize: fontSizes.title,
  },
  pill: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.xs,
    borderRadius: radii.pill,
    paddingHorizontal: spacing.md,
    paddingVertical: spacing.sm,
  },
  pillLabel: {
    fontFamily: fontFamily.bold,
    fontSize: fontSizes.caption,
  },
  notice: {
    fontFamily: fontFamily.regular,
    fontSize: fontSizes.body,
    textAlign: 'center',
  },
  list: { gap: spacing.sm },
});
