PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_completions` (
	`id` text PRIMARY KEY NOT NULL,
	`date` text NOT NULL,
	`source_type` text NOT NULL,
	`source_id` text NOT NULL,
	`product_id` text,
	`completed_at` text NOT NULL,
	FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON UPDATE no action ON DELETE set null,
	CONSTRAINT "completions_source_check" CHECK("__new_completions"."source_type" IN ('routine_step', 'task', 'habit'))
);
--> statement-breakpoint
INSERT INTO `__new_completions`("id", "date", "source_type", "source_id", "product_id", "completed_at") SELECT "id", "date", "source_type", "source_id", "product_id", "completed_at" FROM `completions`;--> statement-breakpoint
DROP TABLE `completions`;--> statement-breakpoint
ALTER TABLE `__new_completions` RENAME TO `completions`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
CREATE INDEX `completions_date_idx` ON `completions` (`date`);--> statement-breakpoint
CREATE INDEX `completions_source_idx` ON `completions` (`source_type`,`source_id`);--> statement-breakpoint
CREATE INDEX `completions_product_idx` ON `completions` (`product_id`);--> statement-breakpoint
CREATE UNIQUE INDEX `completions_date_source_unique` ON `completions` (`date`,`source_type`,`source_id`);--> statement-breakpoint
CREATE TABLE `__new_hair_logs` (
	`id` text PRIMARY KEY NOT NULL,
	`date` text NOT NULL,
	`treatment` text NOT NULL,
	`notes` text DEFAULT '' NOT NULL,
	CONSTRAINT "hair_logs_treatment_check" CHECK("__new_hair_logs"."treatment" IN ('lavagem', 'hidratacao', 'nutricao', 'reconstrucao', 'outro'))
);
--> statement-breakpoint
INSERT INTO `__new_hair_logs`("id", "date", "treatment", "notes") SELECT "id", "date", "treatment", "notes" FROM `hair_logs`;--> statement-breakpoint
DROP TABLE `hair_logs`;--> statement-breakpoint
ALTER TABLE `__new_hair_logs` RENAME TO `hair_logs`;--> statement-breakpoint
CREATE INDEX `hair_logs_date_idx` ON `hair_logs` (`date`);--> statement-breakpoint
CREATE TABLE `__new_notification_map` (
	`id` text PRIMARY KEY NOT NULL,
	`source_type` text NOT NULL,
	`source_id` text NOT NULL,
	`expo_notification_id` text NOT NULL,
	CONSTRAINT "notification_source_check" CHECK("__new_notification_map"."source_type" IN ('routine', 'routine_step', 'task', 'habit', 'product'))
);
--> statement-breakpoint
INSERT INTO `__new_notification_map`("id", "source_type", "source_id", "expo_notification_id") SELECT "id", "source_type", "source_id", "expo_notification_id" FROM `notification_map`;--> statement-breakpoint
DROP TABLE `notification_map`;--> statement-breakpoint
ALTER TABLE `__new_notification_map` RENAME TO `notification_map`;--> statement-breakpoint
CREATE INDEX `notification_map_source_idx` ON `notification_map` (`source_type`,`source_id`);--> statement-breakpoint
CREATE TABLE `__new_products` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`brand` text DEFAULT '' NOT NULL,
	`category` text DEFAULT 'other' NOT NULL,
	`active_ingredients` text DEFAULT '[]' NOT NULL,
	`opened_at` text,
	`pao_months` integer,
	`expires_at` text,
	`notes` text DEFAULT '' NOT NULL,
	`photo_uri` text,
	`archived` integer DEFAULT false NOT NULL,
	`created_at` text NOT NULL,
	CONSTRAINT "products_category_check" CHECK("__new_products"."category" IN ('cleanser', 'toner', 'serum', 'moisturizer', 'sunscreen', 'acne_treatment', 'exfoliant', 'mask', 'shampoo', 'conditioner', 'finisher', 'other')),
	CONSTRAINT "products_pao_months_check" CHECK("__new_products"."pao_months" IS NULL OR "__new_products"."pao_months" >= 0),
	CONSTRAINT "products_ingredients_json_check" CHECK(json_valid("__new_products"."active_ingredients")),
	CONSTRAINT "products_archived_check" CHECK("__new_products"."archived" IN (0, 1))
);
--> statement-breakpoint
INSERT INTO `__new_products`("id", "name", "brand", "category", "active_ingredients", "opened_at", "pao_months", "expires_at", "notes", "photo_uri", "archived", "created_at") SELECT "id", "name", "brand", "category", "active_ingredients", "opened_at", "pao_months", "expires_at", "notes", "photo_uri", "archived", "created_at" FROM `products`;--> statement-breakpoint
DROP TABLE `products`;--> statement-breakpoint
ALTER TABLE `__new_products` RENAME TO `products`;--> statement-breakpoint
CREATE INDEX `products_category_idx` ON `products` (`category`);--> statement-breakpoint
CREATE INDEX `products_expires_at_idx` ON `products` (`expires_at`);--> statement-breakpoint
CREATE TABLE `__new_routine_steps` (
	`id` text PRIMARY KEY NOT NULL,
	`routine_id` text NOT NULL,
	`position` integer NOT NULL,
	`title` text NOT NULL,
	`instruction` text DEFAULT '' NOT NULL,
	`product_id` text,
	`wait_seconds` integer DEFAULT 0 NOT NULL,
	FOREIGN KEY (`routine_id`) REFERENCES `routines`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON UPDATE no action ON DELETE set null,
	CONSTRAINT "routine_steps_position_check" CHECK("__new_routine_steps"."position" >= 0),
	CONSTRAINT "routine_steps_wait_seconds_check" CHECK("__new_routine_steps"."wait_seconds" >= 0)
);
--> statement-breakpoint
INSERT INTO `__new_routine_steps`("id", "routine_id", "position", "title", "instruction", "product_id", "wait_seconds") SELECT "id", "routine_id", "position", "title", "instruction", "product_id", "wait_seconds" FROM `routine_steps`;--> statement-breakpoint
DROP TABLE `routine_steps`;--> statement-breakpoint
ALTER TABLE `__new_routine_steps` RENAME TO `routine_steps`;--> statement-breakpoint
CREATE INDEX `routine_steps_routine_idx` ON `routine_steps` (`routine_id`,`position`);--> statement-breakpoint
CREATE TABLE `__new_routines` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`kind` text NOT NULL,
	`period` text NOT NULL,
	`days_of_week` text DEFAULT '[]' NOT NULL,
	`reminder_time` text,
	`active` integer DEFAULT true NOT NULL,
	CONSTRAINT "routines_kind_check" CHECK("__new_routines"."kind" IN ('skin', 'hair')),
	CONSTRAINT "routines_period_check" CHECK("__new_routines"."period" IN ('morning', 'night', 'weekly')),
	CONSTRAINT "routines_days_json_check" CHECK(json_valid("__new_routines"."days_of_week")),
	CONSTRAINT "routines_active_check" CHECK("__new_routines"."active" IN (0, 1))
);
--> statement-breakpoint
INSERT INTO `__new_routines`("id", "name", "kind", "period", "days_of_week", "reminder_time", "active") SELECT "id", "name", "kind", "period", "days_of_week", "reminder_time", "active" FROM `routines`;--> statement-breakpoint
DROP TABLE `routines`;--> statement-breakpoint
ALTER TABLE `__new_routines` RENAME TO `routines`;--> statement-breakpoint
CREATE INDEX `routines_kind_period_idx` ON `routines` (`kind`,`period`);--> statement-breakpoint
CREATE TABLE `__new_skin_logs` (
	`id` text PRIMARY KEY NOT NULL,
	`date` text NOT NULL,
	`skin_score` integer NOT NULL,
	`pimple_count` integer NOT NULL,
	`oiliness` integer NOT NULL,
	`dryness` integer NOT NULL,
	`sleep_hours` real NOT NULL,
	`water_ml` integer NOT NULL,
	`stress` integer NOT NULL,
	`cycle_note` text,
	`notes` text DEFAULT '' NOT NULL,
	`photo_uri` text,
	CONSTRAINT "skin_logs_score_check" CHECK("__new_skin_logs"."skin_score" BETWEEN 1 AND 5),
	CONSTRAINT "skin_logs_pimples_check" CHECK("__new_skin_logs"."pimple_count" >= 0),
	CONSTRAINT "skin_logs_oiliness_check" CHECK("__new_skin_logs"."oiliness" BETWEEN 1 AND 5),
	CONSTRAINT "skin_logs_dryness_check" CHECK("__new_skin_logs"."dryness" BETWEEN 1 AND 5),
	CONSTRAINT "skin_logs_sleep_check" CHECK("__new_skin_logs"."sleep_hours" >= 0),
	CONSTRAINT "skin_logs_water_check" CHECK("__new_skin_logs"."water_ml" >= 0),
	CONSTRAINT "skin_logs_stress_check" CHECK("__new_skin_logs"."stress" BETWEEN 1 AND 5)
);
--> statement-breakpoint
INSERT INTO `__new_skin_logs`("id", "date", "skin_score", "pimple_count", "oiliness", "dryness", "sleep_hours", "water_ml", "stress", "cycle_note", "notes", "photo_uri") SELECT "id", "date", "skin_score", "pimple_count", "oiliness", "dryness", "sleep_hours", "water_ml", "stress", "cycle_note", "notes", "photo_uri" FROM `skin_logs`;--> statement-breakpoint
DROP TABLE `skin_logs`;--> statement-breakpoint
ALTER TABLE `__new_skin_logs` RENAME TO `skin_logs`;--> statement-breakpoint
CREATE UNIQUE INDEX `skin_logs_date_unique` ON `skin_logs` (`date`);--> statement-breakpoint
CREATE INDEX `skin_logs_date_idx` ON `skin_logs` (`date`);--> statement-breakpoint
CREATE TABLE `__new_tasks` (
	`id` text PRIMARY KEY NOT NULL,
	`title` text NOT NULL,
	`description` text DEFAULT '' NOT NULL,
	`category` text DEFAULT 'other' NOT NULL,
	`recurrence_type` text DEFAULT 'daily' NOT NULL,
	`recurrence_config` text DEFAULT '{}' NOT NULL,
	`time_of_day` text DEFAULT 'any' NOT NULL,
	`reminder_time` text,
	`active` integer DEFAULT true NOT NULL,
	`is_preset` integer DEFAULT false NOT NULL,
	`created_at` text NOT NULL,
	CONSTRAINT "tasks_category_check" CHECK("__new_tasks"."category" IN ('skin', 'hair', 'habit', 'other')),
	CONSTRAINT "tasks_recurrence_check" CHECK("__new_tasks"."recurrence_type" IN ('daily', 'weekdays', 'every_n_days', 'monthly', 'once')),
	CONSTRAINT "tasks_recurrence_json_check" CHECK(json_valid("__new_tasks"."recurrence_config")),
	CONSTRAINT "tasks_active_check" CHECK("__new_tasks"."active" IN (0, 1)),
	CONSTRAINT "tasks_preset_check" CHECK("__new_tasks"."is_preset" IN (0, 1))
);
--> statement-breakpoint
INSERT INTO `__new_tasks`("id", "title", "description", "category", "recurrence_type", "recurrence_config", "time_of_day", "reminder_time", "active", "is_preset", "created_at") SELECT "id", "title", "description", "category", "recurrence_type", "recurrence_config", "time_of_day", "reminder_time", "active", "is_preset", "created_at" FROM `tasks`;--> statement-breakpoint
DROP TABLE `tasks`;--> statement-breakpoint
ALTER TABLE `__new_tasks` RENAME TO `tasks`;--> statement-breakpoint
CREATE INDEX `tasks_active_idx` ON `tasks` (`active`);--> statement-breakpoint
CREATE INDEX `tasks_recurrence_idx` ON `tasks` (`recurrence_type`);--> statement-breakpoint
CREATE TABLE `__new_user_profile` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`skin_type` text DEFAULT 'normal' NOT NULL,
	`skin_concerns` text DEFAULT '[]' NOT NULL,
	`hair_type` text DEFAULT 'straight' NOT NULL,
	`goals` text DEFAULT '[]' NOT NULL,
	`morning_time` text DEFAULT '07:00' NOT NULL,
	`night_time` text DEFAULT '21:00' NOT NULL,
	`theme` text DEFAULT 'system' NOT NULL,
	`onboarding_done` integer DEFAULT false NOT NULL,
	`created_at` text NOT NULL,
	CONSTRAINT "user_profile_theme_check" CHECK("__new_user_profile"."theme" IN ('system', 'light', 'dark')),
	CONSTRAINT "user_profile_skin_type_check" CHECK("__new_user_profile"."skin_type" IN ('oily', 'dry', 'combination', 'normal', 'sensitive')),
	CONSTRAINT "user_profile_hair_type_check" CHECK("__new_user_profile"."hair_type" IN ('straight', 'wavy', 'curly', 'coily', 'oily', 'dry', 'chemically_treated')),
	CONSTRAINT "user_profile_skin_concerns_json_check" CHECK(json_valid("__new_user_profile"."skin_concerns")),
	CONSTRAINT "user_profile_goals_json_check" CHECK(json_valid("__new_user_profile"."goals")),
	CONSTRAINT "user_profile_onboarding_done_check" CHECK("__new_user_profile"."onboarding_done" IN (0, 1))
);
--> statement-breakpoint
INSERT INTO `__new_user_profile`("id", "name", "skin_type", "skin_concerns", "hair_type", "goals", "morning_time", "night_time", "theme", "onboarding_done", "created_at") SELECT "id", "name", "skin_type", "skin_concerns", "hair_type", "goals", "morning_time", "night_time", "theme", "onboarding_done", "created_at" FROM `user_profile`;--> statement-breakpoint
DROP TABLE `user_profile`;--> statement-breakpoint
ALTER TABLE `__new_user_profile` RENAME TO `user_profile`;