PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_routines` (
	`id` text PRIMARY KEY NOT NULL,
	`name` text NOT NULL,
	`kind` text NOT NULL,
	`period` text NOT NULL,
	`days_of_week` text DEFAULT '[]' NOT NULL,
	`reminder_time` text,
	`accent` text DEFAULT 'lavanda' NOT NULL,
	`icon` text DEFAULT 'sparkles' NOT NULL,
	`active` integer DEFAULT true NOT NULL,
	CONSTRAINT "routines_kind_check" CHECK("__new_routines"."kind" IN ('skin', 'hair')),
	CONSTRAINT "routines_period_check" CHECK("__new_routines"."period" IN ('morning', 'night', 'weekly')),
	CONSTRAINT "routines_days_json_check" CHECK(json_valid("__new_routines"."days_of_week")),
	CONSTRAINT "routines_accent_check" CHECK("__new_routines"."accent" IN ('lavanda', 'rosa', 'pessego', 'salvia', 'ceu', 'areia')),
	CONSTRAINT "routines_icon_check" CHECK("__new_routines"."icon" IN ('droplet', 'lotion', 'sun', 'moon', 'sparkles', 'leaf', 'flower', 'scissors', 'dumbbell', 'heart', 'coffee', 'book', 'waves')),
	CONSTRAINT "routines_active_check" CHECK("__new_routines"."active" IN (0, 1))
);
--> statement-breakpoint
INSERT INTO `__new_routines`("id", "name", "kind", "period", "days_of_week", "reminder_time", "active") SELECT "id", "name", "kind", "period", "days_of_week", "reminder_time", "active" FROM `routines`;--> statement-breakpoint
DROP TABLE `routines`;--> statement-breakpoint
ALTER TABLE `__new_routines` RENAME TO `routines`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
CREATE INDEX `routines_kind_period_idx` ON `routines` (`kind`,`period`);