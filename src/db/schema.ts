import { index, integer, real, sqliteTable, text, unique } from 'drizzle-orm/sqlite-core';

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
export type TaskCategory = (typeof taskCategories)[number];
export type RecurrenceType = (typeof recurrenceTypes)[number];
export type TimeOfDay = (typeof timeOfDayValues)[number];
export type CompletionSourceType = (typeof completionSourceTypes)[number];
export type HairTreatment = (typeof hairTreatments)[number];
export type NotificationSourceType = (typeof notificationSourceTypes)[number];

export const userProfile = sqliteTable('user_profile', {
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
});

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
    active: integer('active', { mode: 'boolean' }).notNull().default(true),
  },
  (table) => [index('routines_kind_period_idx').on(table.kind, table.period)],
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
  (table) => [index('routine_steps_routine_idx').on(table.routineId, table.position)],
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
  (table) => [index('skin_logs_date_idx').on(table.date)],
);

export const hairLogs = sqliteTable(
  'hair_logs',
  {
    id: text('id').primaryKey(),
    date: text('date').notNull(),
    treatment: text('treatment', { enum: hairTreatments }).notNull(),
    notes: text('notes').notNull().default(''),
  },
  (table) => [index('hair_logs_date_idx').on(table.date)],
);

export const notificationMap = sqliteTable(
  'notification_map',
  {
    id: text('id').primaryKey(),
    sourceType: text('source_type', { enum: notificationSourceTypes }).notNull(),
    sourceId: text('source_id').notNull(),
    expoNotificationId: text('expo_notification_id').notNull(),
  },
  (table) => [index('notification_map_source_idx').on(table.sourceType, table.sourceId)],
);
