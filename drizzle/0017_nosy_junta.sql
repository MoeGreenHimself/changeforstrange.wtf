CREATE TABLE `verificationQueue` (
	`id` varchar(100) NOT NULL,
	`userId` int NOT NULL,
	`verificationId` varchar(100) NOT NULL,
	`priority` varchar(20) NOT NULL DEFAULT 'normal',
	`status` varchar(20) NOT NULL DEFAULT 'pending',
	`retryCount` int NOT NULL DEFAULT 0,
	`maxRetries` int NOT NULL DEFAULT 3,
	`error` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`startedAt` timestamp,
	`completedAt` timestamp,
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `verificationQueue_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE INDEX `verificationQueue_userId` ON `verificationQueue` (`userId`);--> statement-breakpoint
CREATE INDEX `verificationQueue_status` ON `verificationQueue` (`status`);--> statement-breakpoint
CREATE INDEX `verificationQueue_priority` ON `verificationQueue` (`priority`);--> statement-breakpoint
CREATE INDEX `verificationQueue_createdAt` ON `verificationQueue` (`createdAt`);