CREATE TABLE `liveStreams` (
	`id` varchar(50) NOT NULL,
	`creatorId` int NOT NULL,
	`streamKeyId` varchar(50) NOT NULL,
	`title` varchar(255) NOT NULL,
	`isLive` tinyint NOT NULL DEFAULT 0,
	`startedAt` timestamp,
	`endedAt` timestamp,
	`currentQuality` varchar(50) DEFAULT '720p',
	`bitrates` text,
	`thumbnailUrl` varchar(512),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `liveStreams_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `streamKeys` (
	`id` varchar(50) NOT NULL,
	`creatorId` int NOT NULL,
	`key` varchar(255) NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	`revoked` tinyint NOT NULL DEFAULT 0,
	`revokedAt` timestamp,
	CONSTRAINT `streamKeys_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE INDEX `liveStreams_creatorId` ON `liveStreams` (`creatorId`);--> statement-breakpoint
CREATE INDEX `liveStreams_streamKeyId` ON `liveStreams` (`streamKeyId`);--> statement-breakpoint
CREATE INDEX `streamKeys_creatorId` ON `streamKeys` (`creatorId`);--> statement-breakpoint
CREATE INDEX `streamKeys_key_unique` ON `streamKeys` (`key`);