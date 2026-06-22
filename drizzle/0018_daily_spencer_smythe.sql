CREATE TABLE `creatorDevices` (
	`id` int AUTO_INCREMENT NOT NULL,
	`creatorId` int NOT NULL,
	`deviceType` enum('lovense','wevibe','other') NOT NULL,
	`deviceId` varchar(255) NOT NULL,
	`deviceName` varchar(255) NOT NULL,
	`isConnected` tinyint NOT NULL DEFAULT 1,
	`lastConnectedAt` timestamp NOT NULL DEFAULT (now()),
	`disconnectedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP
);
--> statement-breakpoint
CREATE TABLE `creatorQualityTiers` (
	`id` int AUTO_INCREMENT NOT NULL,
	`creatorId` int NOT NULL,
	`totalWatchHours` int NOT NULL DEFAULT 0,
	`currentQualityTier` enum('480p','720p','1080p','4k') NOT NULL DEFAULT '480p',
	`qualityUnlockedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP
);
--> statement-breakpoint
CREATE TABLE `deviceControl` (
	`id` int AUTO_INCREMENT NOT NULL,
	`streamId` varchar(50) NOT NULL,
	`userId` int NOT NULL,
	`deviceType` enum('lovense','wevibe','other') NOT NULL,
	`command` varchar(255) NOT NULL,
	`intensity` int,
	`duration` int,
	`pattern` varchar(255),
	`createdAt` timestamp NOT NULL DEFAULT (now())
);
--> statement-breakpoint
CREATE TABLE `liveChat` (
	`id` int AUTO_INCREMENT NOT NULL,
	`streamId` varchar(50) NOT NULL,
	`userId` int NOT NULL,
	`message` text NOT NULL,
	`isPrivate` tinyint NOT NULL DEFAULT 0,
	`isPeeker` tinyint NOT NULL DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now())
);
--> statement-breakpoint
CREATE TABLE `streamMetrics` (
	`id` int AUTO_INCREMENT NOT NULL,
	`streamId` varchar(50) NOT NULL,
	`timestamp` timestamp NOT NULL DEFAULT (now()),
	`currentQuality` varchar(50) NOT NULL,
	`bitrate` int NOT NULL,
	`latency` int NOT NULL,
	`fps` int NOT NULL,
	`activeViewers` int NOT NULL,
	`cpuUsage` decimal(5,2),
	`bandwidthUsage` int,
	`createdAt` timestamp NOT NULL DEFAULT (now())
);
--> statement-breakpoint
CREATE TABLE `streamSessions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`streamId` varchar(50) NOT NULL,
	`isPrivate` tinyint NOT NULL DEFAULT 0,
	`privateUserId` int,
	`peekerUserIds` text,
	`peekStartedAt` timestamp,
	`peekDurationSeconds` int NOT NULL DEFAULT 60,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP
);
--> statement-breakpoint
CREATE TABLE `streamTips` (
	`id` int AUTO_INCREMENT NOT NULL,
	`streamId` varchar(50) NOT NULL,
	`fromUserId` int NOT NULL,
	`toCreatorId` int NOT NULL,
	`amount` int NOT NULL,
	`message` text,
	`createdAt` timestamp NOT NULL DEFAULT (now())
);
--> statement-breakpoint
CREATE TABLE `streamViewers` (
	`id` int AUTO_INCREMENT NOT NULL,
	`streamId` varchar(50) NOT NULL,
	`userId` int NOT NULL,
	`joinedAt` timestamp NOT NULL DEFAULT (now()),
	`leftAt` timestamp,
	`watchTimeSeconds` int NOT NULL DEFAULT 0
);
--> statement-breakpoint
CREATE INDEX `creatorDevices_creatorId` ON `creatorDevices` (`creatorId`);--> statement-breakpoint
CREATE INDEX `creatorDevices_isConnected` ON `creatorDevices` (`isConnected`);--> statement-breakpoint
CREATE INDEX `creatorQualityTiers_creatorId_unique` ON `creatorQualityTiers` (`creatorId`);--> statement-breakpoint
CREATE INDEX `deviceControl_streamId` ON `deviceControl` (`streamId`);--> statement-breakpoint
CREATE INDEX `deviceControl_userId` ON `deviceControl` (`userId`);--> statement-breakpoint
CREATE INDEX `deviceControl_createdAt` ON `deviceControl` (`createdAt`);--> statement-breakpoint
CREATE INDEX `liveChat_streamId` ON `liveChat` (`streamId`);--> statement-breakpoint
CREATE INDEX `liveChat_userId` ON `liveChat` (`userId`);--> statement-breakpoint
CREATE INDEX `liveChat_createdAt` ON `liveChat` (`createdAt`);--> statement-breakpoint
CREATE INDEX `liveChat_streamId_createdAt` ON `liveChat` (`streamId`,`createdAt`);--> statement-breakpoint
CREATE INDEX `streamMetrics_streamId` ON `streamMetrics` (`streamId`);--> statement-breakpoint
CREATE INDEX `streamMetrics_timestamp` ON `streamMetrics` (`timestamp`);--> statement-breakpoint
CREATE INDEX `streamMetrics_streamId_timestamp` ON `streamMetrics` (`streamId`,`timestamp`);--> statement-breakpoint
CREATE INDEX `streamSessions_streamId_unique` ON `streamSessions` (`streamId`);--> statement-breakpoint
CREATE INDEX `streamSessions_isPrivate` ON `streamSessions` (`isPrivate`);--> statement-breakpoint
CREATE INDEX `streamTips_streamId` ON `streamTips` (`streamId`);--> statement-breakpoint
CREATE INDEX `streamTips_fromUserId` ON `streamTips` (`fromUserId`);--> statement-breakpoint
CREATE INDEX `streamTips_toCreatorId` ON `streamTips` (`toCreatorId`);--> statement-breakpoint
CREATE INDEX `streamTips_createdAt` ON `streamTips` (`createdAt`);--> statement-breakpoint
CREATE INDEX `streamViewers_streamId` ON `streamViewers` (`streamId`);--> statement-breakpoint
CREATE INDEX `streamViewers_userId` ON `streamViewers` (`userId`);--> statement-breakpoint
CREATE INDEX `streamViewers_streamId_userId_unique` ON `streamViewers` (`streamId`,`userId`);