ALTER TABLE `recipe_ingredients` ADD `sort_order` integer DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE `steps` ADD `sort_order` integer DEFAULT 0 NOT NULL;