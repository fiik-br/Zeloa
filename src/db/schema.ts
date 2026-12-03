import { sql } from 'drizzle-orm';
import { check, index, integer, real, sqliteTable, text, unique } from 'drizzle-orm/sqlite-core';

import type { ThemeMode } from '@/theme/tokens';

export const skinTypes = ['oily', 'dry', 'combination', 'normal', 'sensitive'] as const;
export const skinConcerns = [
  'acne',
  'spots',
  'oiliness',
  'dryness',
  'pores',
  'sensitivity',
] as const;
export const hairTypes = [
  'straight',
  'wavy',
  'curly',
  'coily',
  'oily',
  'dry',
  'chemically_treated',
] as const;
export const productCategories = [
  'cleanser',
  'toner',
  'serum',
  'moisturizer',
  'sunscreen',
  'acne_treatment',
  'exfoliant',
  'mask',
  'shampoo',
  'conditioner',
  'finisher',
  'other',
] as const;
export const routineKinds = ['skin', 'hair'] as const;
export const routinePeriods = ['morning', 'night', 'weekly'] as const;
export const routineAccents = ['lavanda', 'rosa', 'pessego', 'salvia', 'ceu', 'areia'] as const;
export const routineIcons = [
  'droplet',
  'lotion',
  'sun',
  'moon',
  'sparkles',
  'leaf',
  'flower',
  'scissors',
  'dumbbell',
  'heart',
  'coffee',
  'book',
  'waves',
] as const;
export const taskCategories = ['skin', 'hair', 'habit', 'other'] as const;
export const recurrenceTypes = ['daily', 'weekdays', 'every_n_days', 'monthly', 'once'] as const;
export const timeOfDayValues = ['morning', 'afternoon', 'night', 'any'] as const;
export const completionSourceTypes = ['routine_step', 'task', 'habit'] as const;
export const hairTreatments = [
  'lavagem',
  'hidratacao',
  'nutricao',
  'reconstrucao',
  'outro',
] as const;
export const notificationSourceTypes = [
  'routine',
  'routine_step',
  'task',
  'habit',
  'product',
] as const;

export type SkinType = (typeof skinTypes)[number];
export type SkinConcern = (typeof skinConcerns)[number];
export type HairType = (typeof hairTypes)[number];
export type ProductCategory = (typeof productCategories)[number];
export type RoutineKind = (typeof routineKinds)[number];
export type RoutinePeriod = (typeof routinePeriods)[number];
export type RoutineAccent = (typeof routineAccents)[number];
export type RoutineIconKey = (typeof routineIcons)[number];
export type TaskCategory = (typeof taskCategories)[number];
export type RecurrenceType = (typeof recurrenceTypes)[number];
export type TimeOfDay = (typeof timeOfDayValues)[number];
export type CompletionSourceType = (typeof completionSourceTypes)[number];
export type HairTreatment = (typeof hairTreatments)[number];
export type NotificationSourceType = (typeof notificationSourceTypes)[number];

export const userProfile = sqliteTable(
  'user_profile',
  {
    id: text('id').primaryKey(),
    name: text('name').notNull(),
    skinType: text('skin_type', { enum: skinTypes }).notNull().default('normal'),
    skinConcerns: text('skin_concerns', { mode: 'json' })
      .$type<SkinConcern[]>()
      .notNull()
      .default([]),
    hairType: text('hair_type', { enum: hairTypes }).notNull().default('straight'),
    goals: text('goals', { mode: 'json' }).$type<string[]>().notNull().default([]),
    morningTime: text('morning_time').notNull().default('07:00'),
    nightTime: text('night_time').notNull().default('21:00'),
    theme: text('theme').$type<ThemeMode>().notNull().default('system'),
    onboardingDone: integer('onboarding_done', { mode: 'boolean' }).notNull().default(false),
    createdAt: text('created_at').notNull(),
  },
  (table) => [
    check('user_profile_theme_check', sql`${table.theme} IN ('system', 'light', 'dark')`),
    check(
      'user_profile_skin_type_check',
      sql`${table.skinType} IN ('oily', 'dry', 'combination', 'normal', 'sensitive')`,
    ),
    check(
      'user_profile_hair_type_check',
      sql`${table.hairType} IN ('straight', 'wavy', 'curly', 'coily', 'oily', 'dry', 'chemically_treated')`,
    ),
    check('user_profile_skin_concerns_json_check', sql`json_valid(${table.skinConcerns})`),
    check('user_profile_goals_json_check', sql`json_valid(${table.goals})`),
    check('user_profile_onboarding_done_check', sql`${table.onboardingDone} IN (0, 1)`),
  ],
);

export const products = sqliteTable(
  'products',
  {
    id: text('id').primaryKey(),
    name: text('name').notNull(),
    brand: text('brand').notNull().default(''),
    category: text('category', { enum: productCategories }).notNull().default('other'),
    activeIngredients: text('active_ingredients', { mode: 'json' })
      .$type<string[]>()
      .notNull()
      .default([]),
    openedAt: text('opened_at'),
    paoMonths: integer('pao_months'),
    expiresAt: text('expires_at'),
    notes: text('notes').notNull().default(''),
    photoUri: text('photo_uri'),
    archived: integer('archived', { mode: 'boolean' }).notNull().default(false),
    createdAt: text('created_at').notNull(),
  },
  (table) => [
    index('products_category_idx').on(table.category),
    index('products_expires_at_idx').on(table.expiresAt),
    check(
      'products_category_check',
      sql`${table.category} IN ('cleanser', 'toner', 'serum', 'moisturizer', 'sunscreen', 'acne_treatment', 'exfoliant', 'mask', 'shampoo', 'conditioner', 'finisher', 'other')`,
    ),
    check('products_pao_months_check', sql`${table.paoMonths} IS NULL OR ${table.paoMonths} >= 0`),
    check('products_ingredients_json_check', sql`json_valid(${table.activeIngredients})`),
    check('products_archived_check', sql`${table.archived} IN (0, 1)`),
  ],
);

export const routines = sqliteTable(
  'routines',
  {
    id: text('id').primaryKey(),
    name: text('name').notNull(),
    kind: text('kind', { enum: routineKinds }).notNull(),
    period: text('period', { enum: routinePeriods }).notNull(),
    daysOfWeek: text('days_of_week', { mode: 'json' }).$type<number[]>().notNull().default([]),
    reminderTime: text('reminder_time'),
    accent: text('accent', { enum: routineAccents }).notNull().default('lavanda'),
    icon: text('icon', { enum: routineIcons }).notNull().default('sparkles'),
    active: integer('active', { mode: 'boolean' }).notNull().default(true),
  },
  (table) => [
    index('routines_kind_period_idx').on(table.kind, table.period),
    check('routines_kind_check', sql`${table.kind} IN ('skin', 'hair')`),
    check('routines_period_check', sql`${table.period} IN ('morning', 'night', 'weekly')`),
    check('routines_days_json_check', sql`json_valid(${table.daysOfWeek})`),
    check(
      'routines_accent_check',
      sql`${table.accent} IN ('lavanda', 'rosa', 'pessego', 'salvia', 'ceu', 'areia')`,
    ),
    check(
      'routines_icon_check',
      sql`${table.icon} IN ('droplet', 'lotion', 'sun', 'moon', 'sparkles', 'leaf', 'flower', 'scissors', 'dumbbell', 'heart', 'coffee', 'book', 'waves')`,
    ),
    check('routines_active_check', sql`${table.active} IN (0, 1)`),
  ],
);

export const routineSteps = sqliteTable(
  'routine_steps',
  {
    id: text('id').primaryKey(),
    routineId: text('routine_id')
      .notNull()
      .references(() => routines.id, { onDelete: 'cascade' }),
    position: integer('position').notNull(),
    title: text('title').notNull(),
    instruction: text('instruction').notNull().default(''),
    productId: text('product_id').references(() => products.id, { onDelete: 'set null' }),
    waitSeconds: integer('wait_seconds').notNull().default(0),
  },
  (table) => [
    index('routine_steps_routine_idx').on(table.routineId, table.position),
    check('routine_steps_position_check', sql`${table.position} >= 0`),
    check('routine_steps_wait_seconds_check', sql`${table.waitSeconds} >= 0`),
  ],
);

export const tasks = sqliteTable(
  'tasks',
  {
    id: text('id').primaryKey(),
    title: text('title').notNull(),
    description: text('description').notNull().default(''),
    category: text('category', { enum: taskCategories }).notNull().default('other'),
    recurrenceType: text('recurrence_type', { enum: recurrenceTypes }).notNull().default('daily'),
    recurrenceConfig: text('recurrence_config', { mode: 'json' })
      .$type<Record<string, unknown>>()
      .notNull()
      .default({}),
    timeOfDay: text('time_of_day').notNull().default('any'),
    reminderTime: text('reminder_time'),
    active: integer('active', { mode: 'boolean' }).notNull().default(true),
    isPreset: integer('is_preset', { mode: 'boolean' }).notNull().default(false),
    createdAt: text('created_at').notNull(),
  },
  (table) => [
    index('tasks_active_idx').on(table.active),
    index('tasks_recurrence_idx').on(table.recurrenceType),
    check('tasks_category_check', sql`${table.category} IN ('skin', 'hair', 'habit', 'other')`),
    check(
      'tasks_recurrence_check',
      sql`${table.recurrenceType} IN ('daily', 'weekdays', 'every_n_days', 'monthly', 'once')`,
    ),
    check('tasks_recurrence_json_check', sql`json_valid(${table.recurrenceConfig})`),
    check('tasks_active_check', sql`${table.active} IN (0, 1)`),
    check('tasks_preset_check', sql`${table.isPreset} IN (0, 1)`),
  ],
);

export const completions = sqliteTable(
  'completions',
  {
    id: text('id').primaryKey(),
    date: text('date').notNull(),
    sourceType: text('source_type', { enum: completionSourceTypes }).notNull(),
    sourceId: text('source_id').notNull(),
    productId: text('product_id').references(() => products.id, { onDelete: 'set null' }),
    completedAt: text('completed_at').notNull(),
  },
  (table) => [
    index('completions_date_idx').on(table.date),
    index('completions_source_idx').on(table.sourceType, table.sourceId),
    index('completions_product_idx').on(table.productId),
    unique('completions_date_source_unique').on(table.date, table.sourceType, table.sourceId),
    check(
      'completions_source_check',
      sql`${table.sourceType} IN ('routine_step', 'task', 'habit')`,
    ),
  ],
);

export const skinLogs = sqliteTable(
  'skin_logs',
  {
    id: text('id').primaryKey(),
    date: text('date').notNull().unique(),
    skinScore: integer('skin_score').notNull(),
    pimpleCount: integer('pimple_count').notNull(),
    oiliness: integer('oiliness').notNull(),
    dryness: integer('dryness').notNull(),
    sleepHours: real('sleep_hours').notNull(),
    waterMl: integer('water_ml').notNull(),
    stress: integer('stress').notNull(),
    cycleNote: text('cycle_note'),
    notes: text('notes').notNull().default(''),
    photoUri: text('photo_uri'),
  },
  (table) => [
    index('skin_logs_date_idx').on(table.date),
    check('skin_logs_score_check', sql`${table.skinScore} BETWEEN 1 AND 5`),
    check('skin_logs_pimples_check', sql`${table.pimpleCount} >= 0`),
    check('skin_logs_oiliness_check', sql`${table.oiliness} BETWEEN 1 AND 5`),
    check('skin_logs_dryness_check', sql`${table.dryness} BETWEEN 1 AND 5`),
    check('skin_logs_sleep_check', sql`${table.sleepHours} >= 0`),
    check('skin_logs_water_check', sql`${table.waterMl} >= 0`),
    check('skin_logs_stress_check', sql`${table.stress} BETWEEN 1 AND 5`),
  ],
);

export const hairLogs = sqliteTable(
  'hair_logs',
  {
    id: text('id').primaryKey(),
    date: text('date').notNull(),
    treatment: text('treatment', { enum: hairTreatments }).notNull(),
    notes: text('notes').notNull().default(''),
  },
  (table) => [
    index('hair_logs_date_idx').on(table.date),
    check(
      'hair_logs_treatment_check',
      sql`${table.treatment} IN ('lavagem', 'hidratacao', 'nutricao', 'reconstrucao', 'outro')`,
    ),
  ],
);

export const notificationMap = sqliteTable(
  'notification_map',
  {
    id: text('id').primaryKey(),
    sourceType: text('source_type', { enum: notificationSourceTypes }).notNull(),
    sourceId: text('source_id').notNull(),
    expoNotificationId: text('expo_notification_id').notNull(),
  },
  (table) => [
    index('notification_map_source_idx').on(table.sourceType, table.sourceId),
    check(
      'notification_source_check',
      sql`${table.sourceType} IN ('routine', 'routine_step', 'task', 'habit', 'product')`,
    ),
  ],
);
