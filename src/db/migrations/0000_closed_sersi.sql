CREATE TABLE `completions` (
	`id` text PRIMARY KEY NOT NULL,
	`date` text NOT NULL,
	`source_type` text NOT NULL,
	`source_id` text NOT NULL,
	`product_id` text,
	`completed_at` text NOT NULL,
	FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE INDEX `completions_date_idx` ON `completions` (`date`);--> statement-breakpoint
CREATE INDEX `completions_source_idx` ON `completions` (`source_type`,`source_id`);--> statement-breakpoint
CREATE INDEX `completions_product_idx` ON `completions` (`product_id`);--> statement-breakpoint
CREATE UNIQUE INDEX `completions_date_source_unique` ON `completions` (`date`,`source_type`,`source_id`);--> statement-breakpoint
CREATE TABLE `hair_logs` (
	`id` text PRIMARY KEY NOT NULL,
	`date` text NOT NULL,
	`treatment` text NOT NULL,
	`notes` text DEFAULT '' NOT NULL
);
--> statement-breakpoint
CREATE INDEX `hair_logs_date_idx` ON `hair_logs` (`date`);--> statement-breakpoint
CREATE TABLE `notification_map` (
	`id` text PRIMARY KEY NOT NULL,
	`source_type` text NOT NULL,
	`source_id` text NOT NULL,
	`expo_notification_id` text NOT NULL
);
--> statement-breakpoint
CREATE INDEX `notification_map_source_idx` ON `notification_map` (`source_type`,`source_id`);--> statement-breakpoint
CREATE TABLE `products` (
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
	`created_at` text NOT NULL
);
--> statement-breakpoint
CREATE INDEX `products_category_idx` ON `products` (`category`);--> statement-breakpoint
CREATE INDEX `products_expires_at_idx` ON `products` (`expires_at`);--> statement-breakpoint
CREATE TABLE `routine_steps` (
	`id` text PRIMARY KEY NOT NULL,
	`routine_id` text NOT NULL,
	`position` integer NOT NULL,
	`title` text NOT NULL,
	`instruction` text DEFAULT '' NOT NULL,
	`product_id` text,
	`wait_seconds` integer DEFAULT 0 NOT NULL,
	FOREIGN KEY (`routine_id`) REFERENCES `routines`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`product_id`) REFERENCES `products`(`id`) ON UPDATE no action ON DELETE set null
);
--> statement-breakpoint
CREATE INDEX `routine_steps_routine_idx` ON `routine_steps` (`routine_id`,`position`);--> statement-breakpoint
CREATE TABLE `routines` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`kind` text NOT NULL,
	`period` text NOT NULL,
	`days_of_week` text DEFAULT '[]' NOT NULL,
	`reminder_time` text,
	`active` integer DEFAULT true NOT NULL
);
--> statement-breakpoint
CREATE INDEX `routines_kind_period_idx` ON `routines` (`kind`,`period`);--> statement-breakpoint
CREATE TABLE `skin_logs` (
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
	`photo_uri` text
);
--> statement-breakpoint
CREATE UNIQUE INDEX `skin_logs_date_unique` ON `skin_logs` (`date`);--> statement-breakpoint
CREATE INDEX `skin_logs_date_idx` ON `skin_logs` (`date`);--> statement-breakpoint
CREATE TABLE `tasks` (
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
	`created_at` text NOT NULL
);
--> statement-breakpoint
CREATE INDEX `tasks_active_idx` ON `tasks` (`active`);--> statement-breakpoint
CREATE INDEX `tasks_recurrence_idx` ON `tasks` (`recurrence_type`);--> statement-breakpoint
CREATE TABLE `user_profile` (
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
	`created_at` text NOT NULL
);
