ALTER TABLE `creatorVerifications` ADD `idExpirationDate` timestamp;--> statement-breakpoint
ALTER TABLE `creatorVerifications` ADD `faceEmbedding` json;--> statement-breakpoint
ALTER TABLE `creatorVerifications` ADD `biometricData` json;--> statement-breakpoint
ALTER TABLE `creatorVerifications` ADD `lastNotificationSent` timestamp;--> statement-breakpoint
ALTER TABLE `creatorVerifications` ADD `expirationAlertSent` tinyint DEFAULT 0 NOT NULL;