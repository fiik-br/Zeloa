import { useEffect } from 'react';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { ProfileForm, type ProfileFormValues } from '@/components/features/ProfileForm';
import { UpdateCard } from '@/components/features/app-update/UpdateCard';
import { ReminderCard } from '@/components/features/reminders/ReminderCard';
import { Button, Card, Header } from '@/components/ui';
import { useProfile } from '@/hooks/use-profile';
import { strings } from '@/i18n/pt-BR';
import { useUiStore } from '@/store/ui-store';
import { fontFamily, spacing, useTheme } from '@/theme';

export default function PerfilScreen() {
  const { colors } = useTheme();
  const { profile, loading, error, refresh, update } = useProfile();
  const setThemeMode = useUiStore((state) => state.setThemeMode);
  useEffect(() => {
    setThemeMode(profile?.theme ?? 'system');
  }, [profile?.theme, setThemeMode]);

  if (loading) {
    return (
      <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
        <View style={styles.center}>
          <ActivityIndicator color={colors.primary} />
          <Text style={{ color: colors.textMuted }}>{strings.profile.loading}</Text>
        </View>
      </SafeAreaView>
    );
  }

  if (!profile) {
    return (
      <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
        <View style={styles.center}>
          <Text style={{ color: colors.errorText }}>{error ?? strings.profile.loadError}</Text>
          <Button label={strings.profile.retry} onPress={() => void refresh()} />
        </View>
      </SafeAreaView>
    );
  }

  const defaultValues: ProfileFormValues = {
    name: profile.name,
    skinType: profile.skinType,
    skinConcerns: profile.skinConcerns,
    hairType: profile.hairType,
    goals: profile.goals,
    morningTime: profile.morningTime,
    nightTime: profile.nightTime,
    theme: profile.theme,
    onboardingDone: profile.onboardingDone,
  };

  return (
    <SafeAreaView
      edges={['top', 'left', 'right']}
      style={[styles.safeArea, { backgroundColor: colors.background }]}
    >
      <ScrollView contentContainerStyle={styles.content}>
        <Header title={strings.profile.title} subtitle={strings.profile.subtitle} />
        <ProfileForm
          key={profile.id}
          defaultValues={defaultValues}
          submitLabel={strings.profile.saveChanges}
          onSubmit={async (values) => {
            await update(values);
            setThemeMode(values.theme);
          }}
        />
        <Card style={styles.notice}>
          <Text style={[styles.noticeTitle, { color: colors.text }]}>
            {strings.profile.healthTitle}
          </Text>
          <Text style={[styles.noticeText, { color: colors.textMuted }]}>
            {strings.healthWarning}
          </Text>
          <Text style={[styles.noticeText, { color: colors.textMuted }]}>
            {strings.profile.localData}
          </Text>
        </Card>
        <UpdateCard />
        <ReminderCard />
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  content: { paddingHorizontal: spacing.xl, paddingBottom: spacing.xxl },
  center: {
    flex: 1,
    alignItems: 'center',
    justifyContent: 'center',
    gap: spacing.lg,
    padding: spacing.xl,
  },
  notice: { gap: spacing.sm, marginTop: spacing.xl },
  noticeTitle: { fontFamily: fontFamily.bold, fontSize: 16 },
  noticeText: { fontFamily: fontFamily.regular, fontSize: 14, lineHeight: 20 },
});
