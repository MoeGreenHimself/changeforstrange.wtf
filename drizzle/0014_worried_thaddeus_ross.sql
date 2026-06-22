CREATE TABLE `emailVerifications` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`email` varchar(255) NOT NULL,
	`token` varchar(255) NOT NULL,
	`verified` tinyint NOT NULL DEFAULT 0,
	`verifiedAt` timestamp,
	`expiresAt` timestamp NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now())
);
--> statement-breakpoint
CREATE INDEX `emailVerifications_userId` ON `emailVerifications` (`userId`);--> statement-breakpoint
CREATE INDEX `emailVerifications_token_unique` ON `emailVerifications` (`token`);--> statement-breakpoint
CREATE INDEX `emailVerifications_email` ON `emailVerifications` (`email`);