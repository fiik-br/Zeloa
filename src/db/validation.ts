import { z } from 'zod';

import {
  completionSourceTypes,
  hairTreatments,
  hairTypes,
  notificationSourceTypes,
  productCategories,
  recurrenceTypes,
  routineAccents,
  routineIcons,
  routineKinds,
  routinePeriods,
  skinConcerns,
  skinTypes,
  taskCategories,
  timeOfDayValues,
} from './schema';
import { isLocalDate } from '@/utils/product';
import { themeModes } from '@/theme/tokens';
import { strings } from '@/i18n/pt-BR';

const localDate = z.string().refine(isLocalDate, 'Use a real local date in YYYY-MM-DD format');
const nullableLocalDate = localDate.nullable();
const time = z.string().regex(/^([01]\d|2[0-3]):[0-5]\d$/, strings.validation.time);
const nullableTime = time.nullable();
const score = z.number().int().min(1).max(5);
const nonNegativeInteger = z.number().int().nonnegative();
const themeModeSchema = z.enum(themeModes, { error: strings.validation.invalid });

const profileFields = {
  name: z.string().trim().min(1, strings.validation.required),
  skinType: z.enum(skinTypes, { error: strings.validation.invalid }),
  skinConcerns: z.array(z.enum(skinConcerns, { error: strings.validation.invalid })),
  hairType: z.enum(hairTypes, { error: strings.validation.invalid }),
  goals: z.array(z.string()),
  morningTime: time,
  nightTime: time,
  theme: themeModeSchema,
  onboardingDone: z.boolean(),
};

export const profileInputSchema = z.object(profileFields).extend({
  skinType: profileFields.skinType.default('normal'),
  skinConcerns: profileFields.skinConcerns.default([]),
  hairType: profileFields.hairType.default('straight'),
  goals: profileFields.goals.default([]),
  morningTime: profileFields.morningTime.default('07:00'),
  nightTime: profileFields.nightTime.default('21:00'),
  theme: profileFields.theme.default('system'),
  onboardingDone: profileFields.onboardingDone.default(false),
});
export const profileUpdateSchema = z.object(profileFields).partial();
export type ProfileInput = z.input<typeof profileInputSchema>;
export type ProfileUpdate = z.input<typeof profileUpdateSchema>;

const productFields = {
  name: z.string().trim().min(1),
  brand: z.string(),
  category: z.enum(productCategories),
  activeIngredients: z.array(z.string()),
  openedAt: nullableLocalDate,
  paoMonths: nonNegativeInteger.nullable(),
  notes: z.string(),
  photoUri: z.string().nullable(),
  archived: z.boolean(),
};

export const productInputSchema = z.object(productFields).extend({
  brand: productFields.brand.default(''),
  category: productFields.category.default('other'),
  activeIngredients: productFields.activeIngredients.default([]),
  openedAt: productFields.openedAt.default(null),
  paoMonths: productFields.paoMonths.default(null),
  notes: productFields.notes.default(''),
  photoUri: productFields.photoUri.default(null),
  archived: productFields.archived.default(false),
});
export const productUpdateSchema = z.object(productFields).partial();
export type ProductInput = z.input<typeof productInputSchema>;
export type ProductUpdate = z.input<typeof productUpdateSchema>;

const routineFields = {
  name: z.string().trim().min(1),
  kind: z.enum(routineKinds),
  period: z.enum(routinePeriods),
  daysOfWeek: z.array(z.number().int().min(0).max(6)),
  reminderTime: nullableTime,
  accent: z.enum(routineAccents, { error: strings.validation.invalid }),
  icon: z.enum(routineIcons, { error: strings.validation.invalid }),
  active: z.boolean(),
};

export const routineInputSchema = z.object(routineFields).extend({
  daysOfWeek: routineFields.daysOfWeek.default([]),
  reminderTime: routineFields.reminderTime.default(null),
  accent: routineFields.accent.default('lavanda'),
  icon: routineFields.icon.default('sparkles'),
  active: routineFields.active.default(true),
});
export const routineUpdateSchema = z.object(routineFields).partial();
export const routineStepInputSchema = z.object({
  id: z.string().min(1).optional(),
  title: z.string().trim().min(1),
  instruction: z.string().default(''),
  productId: z.string().nullable().default(null),
  waitSeconds: nonNegativeInteger.default(0),
  position: nonNegativeInteger,
});
export type RoutineInput = z.input<typeof routineInputSchema>;
export type RoutineUpdate = z.input<typeof routineUpdateSchema>;
export type RoutineStepInput = z.input<typeof routineStepInputSchema>;

const taskFields = {
  title: z.string().trim().min(1),
  description: z.string(),
  category: z.enum(taskCategories),
  recurrenceType: z.enum(recurrenceTypes),
  recurrenceConfig: z.record(z.string(), z.unknown()),
  timeOfDay: z.enum(timeOfDayValues),
  reminderTime: nullableTime,
  active: z.boolean(),
  isPreset: z.boolean(),
};

export const taskInputSchema = z.object(taskFields).extend({
  description: taskFields.description.default(''),
  category: taskFields.category.default('other'),
  recurrenceType: taskFields.recurrenceType.default('daily'),
  recurrenceConfig: taskFields.recurrenceConfig.default({}),
  timeOfDay: taskFields.timeOfDay.default('any'),
  reminderTime: taskFields.reminderTime.default(null),
  active: taskFields.active.default(true),
  isPreset: taskFields.isPreset.default(false),
});
export const taskUpdateSchema = z.object(taskFields).partial();
export type TaskInput = z.input<typeof taskInputSchema>;
export type TaskUpdate = z.input<typeof taskUpdateSchema>;

export const completionInputSchema = z.object({
  date: localDate,
  sourceType: z.enum(completionSourceTypes),
  sourceId: z.string().min(1),
  productId: z.string().nullable().default(null),
  completedAt: z.string().datetime({ offset: true }).optional(),
});
export type CompletionInput = z.input<typeof completionInputSchema>;

export const skinLogUpsertSchema = z.object({
  date: localDate,
  skinScore: score.optional(),
  pimpleCount: nonNegativeInteger.optional(),
  oiliness: score.optional(),
  dryness: score.optional(),
  sleepHours: z.number().min(0).max(24).optional(),
  waterMl: nonNegativeInteger.optional(),
  stress: score.optional(),
  cycleNote: z.string().nullable().optional(),
  notes: z.string().optional(),
  photoUri: z.string().nullable().optional(),
});
export type SkinLogUpsert = z.infer<typeof skinLogUpsertSchema>;

export const hairLogInputSchema = z.object({
  date: localDate,
  treatment: z.enum(hairTreatments),
  notes: z.string().default(''),
});
export type HairLogInput = z.input<typeof hairLogInputSchema>;

export const notificationInputSchema = z.object({
  id: z.string().min(1),
  sourceType: z.enum(notificationSourceTypes),
  sourceId: z.string().min(1),
  expoNotificationId: z.string().min(1),
});
export type NotificationInput = z.infer<typeof notificationInputSchema>;
