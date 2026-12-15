import { useState } from 'react';
import { StyleSheet, Text, View } from 'react-native';
import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { z } from 'zod';

import { Button, Card, Checkbox, Chip, Input, Select } from '@/components/ui';
import { BlockStylePicker } from '@/components/features/routines/BlockStylePicker';
import { RoutineStepEditor } from '@/components/features/routines/RoutineStepEditor';
import { useProducts } from '@/hooks/use-products';
import { routineInputSchema } from '@/db/validation';
import type { RoutineStepInput } from '@/db/validation';
import { routineKinds, routinePeriods } from '@/db/schema';
import { strings } from '@/i18n/pt-BR';
import { spacing, useTheme } from '@/theme';

const routineFormSchema = routineInputSchema.extend({
  name: z.string().trim().min(1, strings.validation.required),
});
type RoutineFormInput = z.input<typeof routineFormSchema>;
export type RoutineFormValues = z.output<typeof routineFormSchema>;

const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

export interface RoutineFormProps {
  defaultValues?: Partial<RoutineFormInput>;
  initialSteps?: RoutineStepInput[];
  submitLabel?: string;
  onSubmit: (values: RoutineFormValues, steps: RoutineStepInput[]) => Promise<void> | void;
}

export function RoutineForm({
  defaultValues,
  initialSteps = [],
  submitLabel,
  onSubmit,
}: RoutineFormProps) {
  const { colors } = useTheme();
  const t = strings.rotinas;
  const { products } = useProducts({ archived: false });
  const productOptions = products.map((product) => ({
    value: product.id,
    label: product.name,
  }));
  const [steps, setSteps] = useState<RoutineStepInput[]>(initialSteps);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);

  const { control, handleSubmit, watch, setValue, formState } = useForm<
    RoutineFormInput,
    unknown,
    RoutineFormValues
  >({
    resolver: zodResolver(routineFormSchema),
    defaultValues: {
      name: '',
      kind: 'skin',
      period: 'morning',
      daysOfWeek: [],
      reminderTime: null,
      accent: 'lavanda',
      icon: 'sparkles',
      active: true,
      ...defaultValues,
    },
  });

  const daysOfWeek = watch('daysOfWeek') ?? [];
  const icon = watch('icon') ?? 'sparkles';

  function toggleDay(day: number) {
    const next = daysOfWeek.includes(day)
      ? daysOfWeek.filter((d) => d !== day)
      : [...daysOfWeek, day].sort((a, b) => a - b);
    setValue('daysOfWeek', next, { shouldValidate: true });
  }

  async function submit(values: RoutineFormValues) {
    setSaving(true);
    setSaveError(null);
    try {
      await onSubmit(values, steps);
    } catch {
      setSaveError(t.error);
    } finally {
      setSaving(false);
    }
  }

  return (
    <Card style={styles.card}>
      <Controller
        control={control}
        name="name"
        render={({ field, fieldState }) => (
          <Input
            label={t.name}
            value={field.value ?? ''}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            error={fieldState.error?.message}
          />
        )}
      />

      <Controller
        control={control}
        name="kind"
        render={({ field }) => (
          <Select
            label={t.kind}
            options={routineKinds.map((value) => ({
              value,
              label: value === 'skin' ? t.kindSkin : t.kindHair,
            }))}
            value={field.value}
            onValueChange={field.onChange}
          />
        )}
      />

      <Controller
        control={control}
        name="period"
        render={({ field }) => (
          <Select
            label={t.period}
            options={routinePeriods.map((value) => ({
              value,
              label:
                value === 'morning'
                  ? t.periodMorning
                  : value === 'night'
                    ? t.periodNight
                    : t.periodWeekly,
            }))}
            value={field.value}
            onValueChange={field.onChange}
          />
        )}
      />

      <View style={styles.section}>
        <Text style={[styles.label, { color: colors.text }]}>{t.daysOfWeek}</Text>
        <View style={styles.days}>
          {t.days.map((label, day) => (
            <Chip
              key={label}
              label={label}
              selected={daysOfWeek.includes(day)}
              onPress={() => toggleDay(day)}
            />
          ))}
        </View>
      </View>

      <Controller
        control={control}
        name="reminderTime"
        render={({ field, fieldState }) => (
          <Input
            label={t.reminderTime}
            placeholder="07:00"
            value={field.value ?? ''}
            onChangeText={(value) => field.onChange(value.trim() === '' ? null : value)}
            onBlur={field.onBlur}
            error={
              fieldState.error?.message ??
              (field.value && !TIME_RE.test(field.value) ? strings.validation.time : undefined)
            }
          />
        )}
      />

      <Controller
        control={control}
        name="active"
        render={({ field }) => (
          <Checkbox label={t.active} value={field.value ?? true} onValueChange={field.onChange} />
        )}
      />

      <Controller
        control={control}
        name="accent"
        render={({ field }) => (
          <BlockStylePicker
            accent={field.value ?? 'lavanda'}
            icon={icon}
            onAccentChange={(value) => field.onChange(value)}
            onIconChange={(value) => setValue('icon', value, { shouldValidate: true })}
          />
        )}
      />

      <RoutineStepEditor steps={steps} onChange={setSteps} productOptions={productOptions} />

      {saveError ? <Text style={{ color: colors.errorText }}>{saveError}</Text> : null}
      <Button
        label={submitLabel ?? t.save}
        onPress={handleSubmit(submit)}
        loading={saving || formState.isSubmitting}
        fullWidth
      />
    </Card>
  );
}

const styles = StyleSheet.create({
  card: { gap: spacing.md },
  section: { gap: spacing.sm },
  label: { fontWeight: '600' },
  days: { flexDirection: 'row', flexWrap: 'wrap', gap: spacing.sm },
});
