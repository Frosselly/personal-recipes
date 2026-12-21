CREATE TABLE `auth_session` (
	`id` text PRIMARY KEY,
	`user_id` text,
	`secret_hash` blob NOT NULL,
	`token_last_verified_at` integer NOT NULL,
	`created_at` integer NOT NULL,
	CONSTRAINT `fk_auth_session_user_id_users_id_fk` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`)
);
--> statement-breakpoint
PRAGMA foreign_keys=OFF;--> statement-breakpoint
CREATE TABLE `__new_users` (
	`id` text PRIMARY KEY,
	`username` text NOT NULL,
	`role` text DEFAULT 'user'
);
--> statement-breakpoint
INSERT INTO `__new_users`(`id`, `username`, `role`) SELECT `id`, `username`, `role` FROM `users`;--> statement-breakpoint
DROP TABLE `users`;--> statement-breakpoint
ALTER TABLE `__new_users` RENAME TO `users`;--> statement-breakpoint
PRAGMA foreign_keys=ON;