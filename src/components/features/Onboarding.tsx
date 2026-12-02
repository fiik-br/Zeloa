import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { router } from 'expo-router';
import { useState } from 'react';
import { Controller, useForm } from 'react-hook-form';
import { ActivityIndicator, ScrollView, StyleSheet, Text, View } from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';

import { Button, Card, Checkbox, Input, Select } from '@/components/ui';
import type { ProfileInput } from '@/db/validation';
import { profileInputSchema } from '@/db/validation';
import { useProfile } from '@/hooks/use-profile';
import { strings } from '@/i18n/pt-BR';
import { useUiStore } from '@/store/ui-store';
import { fontFamily, fontSizes, spacing, useTheme } from '@/theme';
import { splitGoals } from '@/utils/form';

const totalSteps = 4;

type ProfileFormValues = z.output<typeof profileInputSchema>;

const skinTypeOptions = [
  { value: 'oily', label: strings.skinType.oily },
  { value: 'dry', label: strings.skinType.dry },
  { value: 'combination', label: strings.skinType.combination },
  { value: 'normal', label: strings.skinType.normal },
  { value: 'sensitive', label: strings.skinType.sensitive },
] as const;

const hairTypeOptions = [
  { value: 'straight', label: strings.hairType.straight },
  { value: 'wavy', label: strings.hairType.wavy },
  { value: 'curly', label: strings.hairType.curly },
  { value: 'coily', label: strings.hairType.coily },
  { value: 'oily', label: strings.hairType.oily },
  { value: 'dry', label: strings.hairType.dry },
  { value: 'chemically_treated', label: strings.hairType.chemicallyTreated },
] as const;

const themeOptions = [
  { value: 'system', label: strings.theme.system },
  { value: 'light', label: strings.theme.light },
  { value: 'dark', label: strings.theme.dark },
] as const;

export function Onboarding() {
  const { colors } = useTheme();
  const { save } = useProfile();
  const [step, setStep] = useState(0);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);

  const {
    control,
    handleSubmit,
    trigger,
    formState: { errors },
  } = useForm<ProfileInput, unknown, ProfileFormValues>({
    resolver: zodResolver(profileInputSchema),
    defaultValues: {
      name: '',
      skinType: 'normal',
      skinConcerns: [],
      hairType: 'straight',
      goals: [],
      morningTime: '07:00',
      nightTime: '21:00',
      theme: 'system',
      onboardingDone: false,
    },
    mode: 'onBlur',
  });

  const fieldsByStep: (keyof ProfileInput)[][] = [
    ['name'],
    ['skinType', 'skinConcerns'],
    ['hairType', 'goals'],
    ['morningTime', 'nightTime', 'theme', 'onboardingDone'],
  ];
  const isLastStep = step === totalSteps - 1;

  async function next() {
    const valid = await trigger(fieldsByStep[step]);
    if (valid) setStep((current) => Math.min(current + 1, totalSteps - 1));
  }

  async function submit(values: ProfileFormValues) {
    setSubmitting(true);
    setSubmitError(null);
    try {
      const theme = values.theme;
      await save({ ...values, onboardingDone: true });
      useUiStore.getState().setThemeMode(theme);
      router.replace('/hoje');
    } catch {
      setSubmitError(strings.onboarding.error);
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <SafeAreaView style={[styles.safeArea, { backgroundColor: colors.background }]}>
      <ScrollView contentContainerStyle={styles.content} keyboardShouldPersistTaps="handled">
        <View style={styles.header}>
          <Text accessibilityRole="header" style={[styles.title, { color: colors.text }]}>
            {strings.onboarding.title}
          </Text>
          <Text style={[styles.subtitle, { color: colors.textMuted }]}>
            {strings.onboarding.subtitle}
          </Text>
        </View>

        <View style={styles.progress} accessibilityLabel={`${step + 1}/${totalSteps}`}>
          {strings.onboarding.steps.map((label, index) => (
            <View
              key={label}
              style={[
                styles.step,
                { backgroundColor: index === step ? colors.primary : colors.border },
              ]}
            >
              <Text style={[styles.stepLabel, { color: colors.text }]}>{label}</Text>
            </View>
          ))}
        </View>

        <Card style={styles.card}>
          <Text accessibilityRole="header" style={[styles.stepTitle, { color: colors.text }]}>
            {strings.onboarding.steps[step]}
          </Text>

          {step === 0 ? (
            <>
              <Text style={[styles.description, { color: colors.textMuted }]}>
                {strings.onboarding.nameDescription}
              </Text>
              <Controller
                control={control}
                name="name"
                render={({ field, fieldState }) => (
                  <Input
                    label={strings.profile.name}
                    placeholder={strings.profile.namePlaceholder}
                    value={field.value ?? ''}
                    onChangeText={field.onChange}
                    onBlur={field.onBlur}
                    ref={field.ref}
                    error={
                      fieldState.error?.message ??
                      (errors.name ? strings.validation.required : undefined)
                    }
                    autoCapitalize="words"
                  />
                )}
              />
            </>
          ) : null}

          {step === 1 ? (
            <>
              <Text style={[styles.description, { color: colors.textMuted }]}>
                {strings.onboarding.skinDescription}
              </Text>
              <Controller
                control={control}
                name="skinType"
                render={({ field }) => (
                  <Select
                    label={strings.skinType.label}
                    options={skinTypeOptions}
                    value={field.value}
                    onValueChange={field.onChange}
                  />
                )}
              />
              <View style={styles.section}>
                <Text style={[styles.sectionTitle, { color: colors.text }]}>
                  {strings.skinConcerns.label}
                </Text>
                {(['acne', 'spots', 'oiliness', 'dryness', 'pores', 'sensitivity'] as const).map(
                  (concern) => (
                    <Controller
                      key={concern}
                      control={control}
                      name="skinConcerns"
                      render={({ field }) => (
                        <Checkbox
                          label={strings.skinConcerns[concern]}
                          value={(field.value ?? []).includes(concern)}
                          onValueChange={(checked) =>
                            field.onChange(
                              checked
                                ? [...(field.value ?? []), concern]
                                : (field.value ?? []).filter((item) => item !== concern),
                            )
                          }
                        />
                      )}
                    />
                  ),
                )}
              </View>
            </>
          ) : null}

          {step === 2 ? (
            <>
              <Text style={[styles.description, { color: colors.textMuted }]}>
                {strings.onboarding.hairDescription}
              </Text>
              <Controller
                control={control}
                name="hairType"
                render={({ field }) => (
                  <Select
                    label={strings.hairType.label}
                    options={hairTypeOptions}
                    value={field.value}
                    onValueChange={field.onChange}
                  />
                )}
              />
              <Controller
                control={control}
                name="goals"
                render={({ field }) => (
                  <Input
                    label={strings.onboarding.goals}
                    placeholder={strings.onboarding.goalsPlaceholder}
                    value={(field.value ?? []).join(', ')}
                    onChangeText={(value) => field.onChange(splitGoals(value))}
                    onBlur={field.onBlur}
                    ref={field.ref}
                  />
                )}
              />
            </>
          ) : null}

          {step === 3 ? (
            <>
              <Text style={[styles.description, { color: colors.textMuted }]}>
                {strings.onboarding.rhythmDescription}
              </Text>
              <Controller
                control={control}
                name="morningTime"
                render={({ field, fieldState }) => (
                  <Input
                    label={strings.profile.morningTime}
                    value={field.value ?? ''}
                    onChangeText={field.onChange}
                    onBlur={field.onBlur}
                    ref={field.ref}
                    error={fieldState.error?.message}
                    keyboardType="numbers-and-punctuation"
                    maxLength={5}
                  />
                )}
              />
              <Controller
                control={control}
                name="nightTime"
                render={({ field, fieldState }) => (
                  <Input
                    label={strings.profile.nightTime}
                    value={field.value ?? ''}
                    onChangeText={field.onChange}
                    onBlur={field.onBlur}
                    ref={field.ref}
                    error={fieldState.error?.message}
                    keyboardType="numbers-and-punctuation"
                    maxLength={5}
                  />
                )}
              />
              <Controller
                control={control}
                name="theme"
                render={({ field }) => (
                  <Select
                    label={strings.profile.theme}
                    options={themeOptions}
                    value={field.value}
                    onValueChange={field.onChange}
                  />
                )}
              />
              <View style={[styles.notice, { backgroundColor: colors.surfaceMuted }]}>
                <Text style={[styles.description, { color: colors.textMuted }]}>
                  {strings.onboarding.healthWarning}
                </Text>
              </View>
            </>
          ) : null}

          {submitError ? (
            <Text style={[styles.error, { color: colors.errorText }]}>{submitError}</Text>
          ) : null}

          <View style={styles.actions}>
            {step > 0 ? (
              <Button
                label={strings.common.back}
                variant="outline"
                onPress={() => setStep((current) => current - 1)}
              />
            ) : (
              <View />
            )}
            {isLastStep ? (
              <Button
                label={strings.onboarding.finish}
                onPress={handleSubmit(submit)}
                loading={submitting}
              />
            ) : (
              <Button label={strings.common.next} onPress={next} />
            )}
          </View>
          {submitting ? <ActivityIndicator color={colors.primary} /> : null}
        </Card>

        <Text style={[styles.local, { color: colors.textMuted }]}>{strings.profile.localData}</Text>
      </ScrollView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safeArea: { flex: 1 },
  content: { padding: spacing.xl, gap: spacing.xl, paddingBottom: spacing.xxl },
  header: { gap: spacing.sm },
  title: { fontFamily: fontFamily.bold, fontSize: fontSizes.display },
  subtitle: { fontFamily: fontFamily.regular, fontSize: fontSizes.body },
  progress: { flexDirection: 'row', gap: spacing.sm },
  step: { flex: 1, minHeight: 4, borderRadius: 2 },
  stepLabel: {
    fontFamily: fontFamily.semibold,
    fontSize: fontSizes.caption,
    marginTop: spacing.sm,
  },
  card: { gap: spacing.lg },
  stepTitle: { fontFamily: fontFamily.bold, fontSize: fontSizes.title },
  description: { fontFamily: fontFamily.regular, fontSize: fontSizes.body },
  section: { gap: spacing.sm },
  sectionTitle: { fontFamily: fontFamily.bold, fontSize: fontSizes.body },
  notice: { borderRadius: spacing.md, padding: spacing.lg },
  error: { fontFamily: fontFamily.regular, fontSize: fontSizes.body },
  actions: { flexDirection: 'row', justifyContent: 'space-between', gap: spacing.md },
  local: { fontFamily: fontFamily.regular, fontSize: fontSizes.caption, textAlign: 'center' },
});
