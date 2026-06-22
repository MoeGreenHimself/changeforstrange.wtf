CREATE TABLE `contentModerationQueue` (
	`id` int AUTO_INCREMENT NOT NULL,
	`videoId` int NOT NULL,
	`uploadedBy` int NOT NULL,
	`contentType` varchar(50) NOT NULL,
	`status` varchar(50) NOT NULL DEFAULT 'pending',
	`reason` text,
	`submittedAt` timestamp NOT NULL DEFAULT (now()),
	`reviewedAt` timestamp,
	`reviewedBy` int,
	`reviewNotes` text
);
--> statement-breakpoint
CREATE INDEX `contentModerationQueue_videoId` ON `contentModerationQueue` (`videoId`);--> statement-breakpoint
CREATE INDEX `contentModerationQueue_uploadedBy` ON `contentModerationQueue` (`uploadedBy`);--> statement-breakpoint
CREATE INDEX `contentModerationQueue_status` ON `contentModerationQueue` (`status`);--> statement-breakpoint
CREATE INDEX `contentModerationQueue_reviewedBy` ON `contentModerationQueue` (`reviewedBy`);--> statement-breakpoint
CREATE INDEX `contentModerationQueue_submittedAt` ON `contentModerationQueue` (`submittedAt`);