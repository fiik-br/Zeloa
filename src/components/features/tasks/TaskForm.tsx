import { useState } from 'react';
import { StyleSheet, Text } from 'react-native';
import { zodResolver } from '@hookform/resolvers/zod';
import { Controller, useForm } from 'react-hook-form';
import { z } from 'zod';

import { Button, Card, Checkbox, Input, Select } from '@/components/ui';
import { recurrenceTypes, taskCategories, timeOfDayValues } from '@/db/schema';
import { taskInputSchema } from '@/db/validation';
import type { TaskInput } from '@/db/validation';
import { strings } from '@/i18n/pt-BR';
import { spacing, useTheme } from '@/theme';

const taskFormSchema = taskInputSchema.extend({
  title: z.string().trim().min(1, strings.validation.required),
  everyNDays: z.number().int().min(1).optional(),
  dayOfMonth: z.number().int().min(1).max(31).optional(),
});
type TaskFormInput = z.input<typeof taskFormSchema>;
export type TaskFormValues = z.output<typeof taskFormSchema>;

const TIME_RE = /^([01]\d|2[0-3]):[0-5]\d$/;

export interface TaskFormProps {
  mode?: 'task' | 'habit';
  defaultValues?: Partial<TaskFormInput>;
  submitLabel?: string;
  onSubmit: (input: TaskInput) => Promise<void> | void;
}

export function TaskForm({ mode = 'task', defaultValues, submitLabel, onSubmit }: TaskFormProps) {
  const { colors } = useTheme();
  const t = strings.tarefas;
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const isHabit = mode === 'habit';

  const { control, handleSubmit, watch, formState } = useForm<
    TaskFormInput,
    unknown,
    TaskFormValues
  >({
    resolver: zodResolver(taskFormSchema),
    defaultValues: {
      title: '',
      description: '',
      category: isHabit ? 'habit' : 'other',
      recurrenceType: 'daily',
      recurrenceConfig: {},
      timeOfDay: 'any',
      reminderTime: null,
      active: true,
      isPreset: false,
      ...defaultValues,
    },
  });

  const recurrenceType = watch('recurrenceType');

  async function submit(values: TaskFormValues) {
    setSaving(true);
    setSaveError(null);
    try {
      const recurrenceConfig: Record<string, unknown> = {};
      if (values.recurrenceType === 'every_n_days')
        recurrenceConfig.everyNDays = values.everyNDays ?? 1;
      if (values.recurrenceType === 'monthly' && values.dayOfMonth !== undefined)
        recurrenceConfig.dayOfMonth = values.dayOfMonth;
      const input: TaskInput = {
        title: values.title,
        description: values.description,
        category: isHabit ? 'habit' : values.category,
        recurrenceType: values.recurrenceType,
        recurrenceConfig,
        timeOfDay: values.timeOfDay,
        reminderTime: values.reminderTime,
        active: values.active,
        isPreset: false,
      };
      await onSubmit(input);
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
        name="title"
        render={({ field, fieldState }) => (
          <Input
            label={t.titleField}
            value={field.value ?? ''}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            error={fieldState.error?.message}
          />
        )}
      />

      <Controller
        control={control}
        name="description"
        render={({ field }) => (
          <Input
            label={t.description}
            value={field.value ?? ''}
            onChangeText={field.onChange}
            onBlur={field.onBlur}
            multiline
          />
        )}
      />

      {isHabit ? null : (
        <Controller
          control={control}
          name="category"
          render={({ field }) => (
            <Select
              label={t.category}
              options={taskCategories
                .filter((c) => c !== 'habit')
                .map((value) => ({
                  value,
                  label:
                    value === 'skin'
                      ? t.categorySkin
                      : value === 'hair'
                        ? t.categoryHair
                        : t.categoryOther,
                }))}
              value={field.value}
              onValueChange={field.onChange}
            />
          )}
        />
      )}

      <Controller
        control={control}
        name="recurrenceType"
        render={({ field }) => (
          <Select
            label={t.recurrence}
            options={recurrenceTypes.map((value) => ({
              value,
              label:
                value === 'daily'
                  ? t.recurrenceDaily
                  : value === 'weekdays'
                    ? t.recurrenceWeekdays
                    : value === 'every_n_days'
                      ? t.recurrenceEveryNDays
                      : value === 'monthly'
                        ? t.recurrenceMonthly
                        : t.recurrenceOnce,
            }))}
            value={field.value}
            onValueChange={field.onChange}
          />
        )}
      />

      {recurrenceType === 'every_n_days' ? (
        <Controller
          control={control}
          name="everyNDays"
          render={({ field }) => (
            <Input
              label={t.everyNDays}
              keyboardType="number-pad"
              value={field.value ? String(field.value) : '1'}
              onChangeText={(value) => field.onChange(Number.parseInt(value, 10) || 1)}
            />
          )}
        />
      ) : null}

      {recurrenceType === 'monthly' ? (
        <Controller
          control={control}
          name="dayOfMonth"
          render={({ field }) => (
            <Input
              label={t.dayOfMonth}
              keyboardType="number-pad"
              value={field.value ? String(field.value) : ''}
              onChangeText={(value) =>
                field.onChange(value === '' ? undefined : Number.parseInt(value, 10) || 1)
              }
            />
          )}
        />
      ) : null}

      <Controller
        control={control}
        name="timeOfDay"
        render={({ field }) => (
          <Select
            label={t.timeOfDay}
            options={timeOfDayValues.map((value) => ({
              value,
              label:
                value === 'morning'
                  ? t.todMorning
                  : value === 'afternoon'
                    ? t.todAfternoon
                    : value === 'night'
                      ? t.todNight
                      : t.todAny,
            }))}
            value={field.value}
            onValueChange={field.onChange}
          />
        )}
      />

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

const styles = StyleSheet.create({ card: { gap: spacing.md } });
