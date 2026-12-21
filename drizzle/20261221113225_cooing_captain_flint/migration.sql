PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_auth_session` (
	`id` text PRIMARY KEY,
	`user_id` text NOT NULL,
	`secret_hash` blob NOT NULL,
	`token_last_verified_at` integer NOT NULL,
	`created_at` integer NOT NULL,
	CONSTRAINT `fk_auth_session_user_id_users_id_fk` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`)
);
--> statement-breakpoint
INSERT INTO `__new_auth_session`(`id`, `user_id`, `secret_hash`, `token_last_verified_at`, `created_at`) SELECT `id`, `user_id`, `secret_hash`, `token_last_verified_at`, `created_at` FROM `auth_session`;--> statement-breakpoint
DROP TABLE `auth_session`;--> statement-breakpoint
ALTER TABLE `__new_auth_session` RENAME TO `auth_session`;--> statement-breakpoint
PRAGMA foreign_keys=ON;