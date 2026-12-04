import { LinearGradient } from 'expo-linear-gradient';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { RoutineIcon } from '@/components/icons';
import { getAccentStyle } from '@/content/routine-style';
import type { Routine } from '@/db/repositories/routine-repository';
import { strings } from '@/i18n/pt-BR';
import { fontFamily, radii, spacing } from '@/theme';

export interface RoutineBlockProps {
  routine: Routine;
  /** Total de etapas cadastradas na rotina. */
  stepsTotal: number;
  /** Etapas concluídas no dia exibido. */
  stepsDone: number;
  onPress: (routine: Routine) => void;
}

export function RoutineBlock({ routine, stepsTotal, stepsDone, onPress }: RoutineBlockProps) {
  const t = strings.rotinas;
  const accent = getAccentStyle(routine.accent);
  const kind = routine.kind === 'skin' ? t.kindSkin : t.kindHair;
  const period =
    routine.period === 'morning'
      ? t.periodMorning
      : routine.period === 'night'
        ? t.periodNight
        : t.periodWeekly;
  const progress = stepsTotal > 0 ? Math.min(1, stepsDone / stepsTotal) : 0;

  return (
    <Pressable
      accessibilityRole="button"
      accessibilityLabel={`${routine.name}. ${kind}, ${period}. ${stepsDone} de ${stepsTotal} ${t.stepsCount}`}
      accessibilityState={{ disabled: false }}
      onPress={() => onPress(routine)}
      style={[styles.wrapper, !routine.active && styles.inactive]}
      testID={`routine-block-${routine.id}`}
    >
      <LinearGradient
        colors={accent.gradient}
        start={{ x: 0, y: 0 }}
        end={{ x: 1, y: 1 }}
        style={styles.gradient}
      >
        <View style={styles.topRow}>
          <View style={styles.iconBox}>
            <RoutineIcon name={routine.icon} color="#FFFFFF" size={20} />
          </View>
          {routine.active ? null : (
            <View style={styles.pausedBadge}>
              <Text style={styles.pausedText}>{t.paused}</Text>
            </View>
          )}
        </View>

        <View style={styles.body}>
          <Text numberOfLines={2} style={styles.name}>
            {routine.name}
          </Text>
          <Text numberOfLines={1} style={styles.meta}>
            {`${kind} · ${period} · ${stepsTotal} ${t.stepsCount}`}
          </Text>
        </View>

        <View style={styles.footer}>
          <Text
            style={styles.progressLabel}
          >{`${stepsDone}/${stepsTotal} ${t.todayProgress}`}</Text>
          <View style={styles.track}>
            <View style={[styles.fill, { width: `${Math.round(progress * 100)}%` }]} />
          </View>
        </View>
      </LinearGradient>
    </Pressable>
  );
}

const styles = StyleSheet.create({
  wrapper: {
    width: '48%',
    borderRadius: radii.xl,
    overflow: 'hidden',
  },
  inactive: { opacity: 0.62 },
  gradient: {
    minHeight: 150,
    borderRadius: radii.xl,
    padding: spacing.md,
    justifyContent: 'space-between',
  },
  topRow: {
    flexDirection: 'row',
    alignItems: 'flex-start',
    justifyContent: 'space-between',
  },
  iconBox: {
    width: 36,
    height: 36,
    borderRadius: radii.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
  },
  pausedBadge: {
    backgroundColor: 'rgba(255, 255, 255, 0.9)',
    borderRadius: radii.pill,
    paddingHorizontal: spacing.sm,
    paddingVertical: 2,
  },
  pausedText: {
    fontFamily: fontFamily.bold,
    fontSize: 10,
    color: '#3E2352',
  },
  body: { gap: 2, marginTop: spacing.sm },
  name: {
    fontFamily: fontFamily.display,
    fontSize: 16,
    color: '#FFFFFF',
  },
  meta: {
    fontFamily: fontFamily.semibold,
    fontSize: 11,
    color: 'rgba(255, 255, 255, 0.88)',
  },
  footer: { gap: spacing.xs, marginTop: spacing.md },
  progressLabel: {
    fontFamily: fontFamily.bold,
    fontSize: 11,
    color: '#FFFFFF',
  },
  track: {
    height: 5,
    borderRadius: radii.pill,
    backgroundColor: 'rgba(255, 255, 255, 0.28)',
    overflow: 'hidden',
  },
  fill: {
    height: 5,
    borderRadius: radii.pill,
    backgroundColor: '#FFFFFF',
  },
});
