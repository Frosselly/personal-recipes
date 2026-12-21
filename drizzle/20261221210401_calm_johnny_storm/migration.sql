ALTER TABLE `users` ADD `google_id` text NOT NULL;--> statement-breakpoint
ALTER TABLE `users` ADD `email` text NOT NULL;--> statement-breakpoint
PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_users` (
	`id` text PRIMARY KEY,
	`google_id` text NOT NULL UNIQUE,
	`email` text NOT NULL UNIQUE,
	`username` text NOT NULL,
	`role` text DEFAULT 'user' NOT NULL
);
--> statement-breakpoint
INSERT INTO `__new_users`(`id`, `username`, `role`) SELECT `id`, `username`, `role` FROM `users`;--> statement-breakpoint
DROP TABLE `users`;--> statement-breakpoint
ALTER TABLE `__new_users` RENAME TO `users`;--> statement-breakpoint
PRAGMA foreign_keys=ON;--> statement-breakpoint
PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_auth_session` (
	`id` text PRIMARY KEY,
	`user_id` text NOT NULL,
	`secret_hash` blob NOT NULL,
	`token_last_verified_at` integer NOT NULL,
	`created_at` integer NOT NULL,
	CONSTRAINT `fk_auth_session_user_id_users_id_fk` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE
);
--> statement-breakpoint
INSERT INTO `__new_auth_session`(`id`, `user_id`, `secret_hash`, `token_last_verified_at`, `created_at`) SELECT `id`, `user_id`, `secret_hash`, `token_last_verified_at`, `created_at` FROM `auth_session`;--> statement-breakpoint
DROP TABLE `auth_session`;--> statement-breakpoint
ALTER TABLE `__new_auth_session` RENAME TO `auth_session`;--> statement-breakpoint
PRAGMA foreign_keys=ON;