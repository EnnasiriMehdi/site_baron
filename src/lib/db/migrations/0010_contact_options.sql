CREATE TABLE `contact_equipments` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`label` text NOT NULL,
	`position` integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `contact_equipments_label_unique` ON `contact_equipments` (`label`);--> statement-breakpoint
CREATE TABLE `contact_request_type_equipments` (
	`request_type_id` integer NOT NULL,
	`equipment_id` integer NOT NULL,
	PRIMARY KEY(`request_type_id`, `equipment_id`),
	FOREIGN KEY (`request_type_id`) REFERENCES `contact_request_types`(`id`) ON UPDATE no action ON DELETE cascade,
	FOREIGN KEY (`equipment_id`) REFERENCES `contact_equipments`(`id`) ON UPDATE no action ON DELETE cascade
);
--> statement-breakpoint
CREATE TABLE `contact_request_types` (
	`id` integer PRIMARY KEY AUTOINCREMENT NOT NULL,
	`label` text NOT NULL,
	`position` integer DEFAULT 0 NOT NULL
);
--> statement-breakpoint
CREATE UNIQUE INDEX `contact_request_types_label_unique` ON `contact_request_types` (`label`);--> statement-breakpoint
-- Valeurs de départ des listes du formulaire de contact (ensuite modifiables dans /admin/form).
INSERT INTO `contact_request_types` (`id`, `label`, `position`) VALUES
	(1, 'Installer ou changer d''appareil', 1),
	(2, 'Demander une prestation d''entretien', 2),
	(3, 'Être dépanné', 3),
	(4, 'Demander des informations / conseils', 4),
	(5, 'Autre', 5);
--> statement-breakpoint
INSERT INTO `contact_equipments` (`id`, `label`, `position`) VALUES
	(1, 'Chaudière gaz', 1),
	(2, 'Chaudière fioul', 2),
	(3, 'Pompe à chaleur', 3),
	(4, 'Climatisation', 4),
	(5, 'Chauffe-eau', 5),
	(6, 'Plancher chauffant', 6),
	(7, 'Poêle', 7),
	(8, 'VMC', 8),
	(9, 'Plomberie / sanitaires', 9),
	(10, 'Autre', 10);
--> statement-breakpoint
-- Installation, entretien et dépannage proposent tous les équipements.
INSERT INTO `contact_request_type_equipments` (`request_type_id`, `equipment_id`)
SELECT `contact_request_types`.`id`, `contact_equipments`.`id`
FROM `contact_request_types`, `contact_equipments`
WHERE `contact_request_types`.`id` IN (1, 2, 3);