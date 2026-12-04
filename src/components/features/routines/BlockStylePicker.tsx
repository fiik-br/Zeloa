import { LinearGradient } from 'expo-linear-gradient';
import { Pressable, StyleSheet, Text, View } from 'react-native';

import { CheckIcon, RoutineIcon } from '@/components/icons';
import { getAccentStyle, ROUTINE_ACCENTS, ROUTINE_ICON_OPTIONS } from '@/content/routine-style';
import type { RoutineAccent, RoutineIconKey } from '@/db/schema';
import { strings } from '@/i18n/pt-BR';
import { fontFamily, fontSizes, radii, spacing, useTheme } from '@/theme';

export interface BlockStylePickerProps {
  accent: RoutineAccent;
  icon: RoutineIconKey;
  onAccentChange: (accent: RoutineAccent) => void;
  onIconChange: (icon: RoutineIconKey) => void;
}

export function BlockStylePicker({
  accent,
  icon,
  onAccentChange,
  onIconChange,
}: BlockStylePickerProps) {
  const { colors } = useTheme();
  const t = strings.rotinas.block;
  const style = getAccentStyle(accent);

  return (
    <View style={styles.container}>
      <Text style={[styles.label, { color: colors.text }]}>{t.title}</Text>

      <View style={styles.preview}>
        <LinearGradient
          colors={style.gradient}
          start={{ x: 0, y: 0 }}
          end={{ x: 1, y: 1 }}
          style={styles.previewGradient}
        >
          <View style={styles.previewIcon}>
            <RoutineIcon name={icon} color="#FFFFFF" size={20} />
          </View>
          <Text numberOfLines={1} style={styles.previewName}>
            {strings.rotinas.myRoutines}
          </Text>
        </LinearGradient>
        <Text style={[styles.previewHint, { color: colors.textMuted }]}>{t.preview}</Text>
      </View>

      <Text style={[styles.subLabel, { color: colors.textMuted }]}>{t.accent}</Text>
      <View style={styles.accents}>
        {(Object.keys(ROUTINE_ACCENTS) as RoutineAccent[]).map((key) => {
          const option = ROUTINE_ACCENTS[key];
          const selected = key === accent;
          return (
            <Pressable
              key={key}
              accessibilityRole="radio"
              accessibilityLabel={option.label}
              accessibilityState={{ selected }}
              onPress={() => onAccentChange(key)}
              style={[
                styles.accent,
                {
                  borderColor: selected ? colors.primary : 'transparent',
                  borderWidth: selected ? 2 : 0,
                },
              ]}
              testID={`accent-${key}`}
            >
              <LinearGradient
                colors={option.gradient}
                start={{ x: 0, y: 0 }}
                end={{ x: 1, y: 1 }}
                style={styles.accentFill}
              />
            </Pressable>
          );
        })}
      </View>

      <Text style={[styles.subLabel, { color: colors.textMuted }]}>{t.icon}</Text>
      <View style={styles.icons}>
        {ROUTINE_ICON_OPTIONS.map((option) => {
          const selected = option.key === icon;
          return (
            <Pressable
              key={option.key}
              accessibilityRole="radio"
              accessibilityLabel={option.label}
              accessibilityState={{ selected }}
              onPress={() => onIconChange(option.key)}
              style={[
                styles.iconButton,
                {
                  backgroundColor: selected ? colors.primarySoft : colors.surfaceMuted,
                  borderColor: selected ? colors.primary : 'transparent',
                },
              ]}
              testID={`icon-option-${option.key}`}
            >
              <RoutineIcon
                name={option.key}
                color={selected ? colors.primary : colors.textMuted}
                size={20}
              />
              {selected ? (
                <View style={[styles.iconCheck, { backgroundColor: colors.primary }]}>
                  <CheckIcon color={colors.onPrimary} size={9} strokeWidth={3} />
                </View>
              ) : null}
            </Pressable>
          );
        })}
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  container: { gap: spacing.sm },
  label: {
    fontFamily: fontFamily.bold,
    fontSize: fontSizes.body,
  },
  subLabel: {
    fontFamily: fontFamily.bold,
    fontSize: fontSizes.caption,
    textTransform: 'uppercase',
    letterSpacing: 1.2,
  },
  preview: { gap: spacing.xs },
  previewGradient: {
    borderRadius: radii.lg,
    padding: spacing.md,
    minHeight: 96,
    justifyContent: 'space-between',
  },
  previewIcon: {
    width: 34,
    height: 34,
    borderRadius: radii.md,
    alignItems: 'center',
    justifyContent: 'center',
    backgroundColor: 'rgba(255, 255, 255, 0.25)',
  },
  previewName: {
    fontFamily: fontFamily.display,
    fontSize: 15,
    color: '#FFFFFF',
  },
  previewHint: {
    fontFamily: fontFamily.regular,
    fontSize: fontSizes.caption,
  },
  accents: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  accent: {
    width: 44,
    height: 44,
    borderRadius: radii.pill,
    padding: 3,
  },
  accentFill: {
    flex: 1,
    borderRadius: radii.pill,
  },
  icons: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
  iconButton: {
    width: 44,
    height: 44,
    borderRadius: radii.md,
    borderWidth: 1,
    alignItems: 'center',
    justifyContent: 'center',
  },
  iconCheck: {
    position: 'absolute',
    right: -2,
    bottom: -2,
    width: 14,
    height: 14,
    borderRadius: radii.pill,
    alignItems: 'center',
    justifyContent: 'center',
  },
});
