CREATE TABLE `step_images` (
	`id` text PRIMARY KEY,
	`image_url` text NOT NULL,
	`step_id` text NOT NULL,
	CONSTRAINT `fk_step_images_step_id_steps_id_fk` FOREIGN KEY (`step_id`) REFERENCES `steps`(`id`) ON DELETE CASCADE
);
--> statement-breakpoint
DROP TABLE `task`;