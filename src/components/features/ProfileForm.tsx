import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { Controller, useForm } from 'react-hook-form';
import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';

import { Button, Card, Checkbox, Input, Select } from '@/components/ui';
import type { ProfileInput } from '@/db/validation';
import { profileInputSchema } from '@/db/validation';
import { strings } from '@/i18n/pt-BR';
import { fontFamily, fontSizes, spacing, useTheme } from '@/theme';
import { splitGoals } from '@/utils/form';

export type ProfileFormValues = z.output<typeof profileInputSchema>;

export interface ProfileFormProps {
  defaultValues: ProfileFormValues;
  onSubmit: (values: ProfileFormValues) => Promise<void> | void;
  submitLabel: string;
}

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

export function ProfileForm({ defaultValues, onSubmit, submitLabel }: ProfileFormProps) {
  const { colors } = useTheme();
  const {
    control,
    handleSubmit,
    formState: { isSubmitting },
  } = useForm<ProfileInput, unknown, ProfileFormValues>({
    resolver: zodResolver(profileInputSchema),
    defaultValues,
    mode: 'onBlur',
    reValidateMode: 'onChange',
  });
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [saved, setSaved] = useState(false);

  async function submit(values: ProfileFormValues) {
    setSubmitError(null);
    setSaved(false);
    try {
      await onSubmit(values);
      setSaved(true);
    } catch {
      setSubmitError(strings.profile.saveError);
    }
  }

  return (
    <Card style={styles.card}>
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
            error={fieldState.error?.message}
            autoCapitalize="words"
          />
        )}
      />

      <Controller
        control={control}
        name="skinType"
        render={({ field, fieldState }) => (
          <Select
            label={strings.skinType.label}
            options={skinTypeOptions}
            value={field.value ?? ''}
            onValueChange={field.onChange}
            accessibilityLabel={strings.skinType.label}
            accessibilityHint={fieldState.error?.message}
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
                  onValueChange={(checked) => {
                    field.onChange(
                      checked
                        ? [...(field.value ?? []), concern]
                        : (field.value ?? []).filter((item) => item !== concern),
                    );
                  }}
                />
              )}
            />
          ),
        )}
      </View>

      <Controller
        control={control}
        name="hairType"
        render={({ field }) => (
          <Select
            label={strings.hairType.label}
            options={hairTypeOptions}
            value={field.value ?? ''}
            onValueChange={field.onChange}
          />
        )}
      />

      <Controller
        control={control}
        name="goals"
        render={({ field }) => (
          <Input
            label={strings.profile.goals}
            placeholder={strings.profile.goalsPlaceholder}
            helperText={strings.profile.goalsHelper}
            value={(field.value ?? []).join(', ')}
            onChangeText={(value) => field.onChange(splitGoals(value))}
            onBlur={field.onBlur}
            ref={field.ref}
          />
        )}
      />

      <View style={styles.section}>
        <Text style={[styles.sectionTitle, { color: colors.text }]}>
          {strings.profile.preferredTimes}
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
              placeholder={strings.validation.time}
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
              placeholder={strings.validation.time}
            />
          )}
        />
      </View>

      <Controller
        control={control}
        name="theme"
        render={({ field }) => (
          <Select
            label={strings.profile.theme}
            options={themeOptions}
            value={field.value ?? ''}
            onValueChange={field.onChange}
          />
        )}
      />

      {submitError ? (
        <Text style={[styles.error, { color: colors.errorText }]}>{submitError}</Text>
      ) : null}
      {saved ? (
        <Text style={[styles.saved, { color: colors.successText }]}>{strings.profile.saved}</Text>
      ) : null}
      <Button label={submitLabel} onPress={handleSubmit(submit)} loading={isSubmitting} fullWidth />
    </Card>
  );
}
const styles = StyleSheet.create({
  card: { gap: spacing.lg },
  section: { gap: spacing.sm },
  sectionTitle: { fontFamily: fontFamily.bold, fontSize: fontSizes.body },
  error: { fontFamily: fontFamily.regular, fontSize: fontSizes.body },
  saved: { fontFamily: fontFamily.semibold, fontSize: fontSizes.body },
});
