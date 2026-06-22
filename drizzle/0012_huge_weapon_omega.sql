CREATE TABLE `categoryMetrics` (
	`id` int AUTO_INCREMENT NOT NULL,
	`categoryId` int NOT NULL,
	`searchVolume` int NOT NULL DEFAULT 0,
	`viewVolume` int NOT NULL DEFAULT 0,
	`uploadFrequency` int NOT NULL DEFAULT 0,
	`creatorActivityScore` decimal(10,2) NOT NULL DEFAULT '0.00',
	`trendingScore` decimal(10,2) NOT NULL DEFAULT '0.00',
	`engagementVelocity` decimal(10,2) NOT NULL DEFAULT '0.00',
	`lastUpdated` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	`createdAt` timestamp NOT NULL DEFAULT (now())
);
--> statement-breakpoint
CREATE TABLE `contentSimilarity` (
	`id` int AUTO_INCREMENT NOT NULL,
	`videoId1` int NOT NULL,
	`videoId2` int NOT NULL,
	`similarityScore` decimal(10,2) NOT NULL DEFAULT '0.00',
	`sharedTags` int NOT NULL DEFAULT 0,
	`sharedCategory` tinyint NOT NULL DEFAULT 0,
	`lastUpdated` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP
);
--> statement-breakpoint
CREATE TABLE `creatorSimilarity` (
	`id` int AUTO_INCREMENT NOT NULL,
	`creatorId1` int NOT NULL,
	`creatorId2` int NOT NULL,
	`similarityScore` decimal(10,2) NOT NULL DEFAULT '0.00',
	`sharedFollowers` int NOT NULL DEFAULT 0,
	`sharedCategories` int NOT NULL DEFAULT 0,
	`lastUpdated` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP
);
--> statement-breakpoint
CREATE TABLE `featuredContent` (
	`id` int AUTO_INCREMENT NOT NULL,
	`videoId` int NOT NULL,
	`curatedBy` int,
	`reason` varchar(255) NOT NULL,
	`startDate` timestamp NOT NULL,
	`endDate` timestamp NOT NULL,
	`displayOrder` int NOT NULL DEFAULT 0,
	`isActive` tinyint NOT NULL DEFAULT 1,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP
);
--> statement-breakpoint
CREATE TABLE `globalTrafficMetrics` (
	`id` int AUTO_INCREMENT NOT NULL,
	`date` varchar(10) NOT NULL,
	`totalViews` int NOT NULL DEFAULT 0,
	`totalEngagements` int NOT NULL DEFAULT 0,
	`totalUniqueUsers` int NOT NULL DEFAULT 0,
	`peakHour` int NOT NULL DEFAULT 0,
	`averageSessionDuration` int NOT NULL DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now())
);
--> statement-breakpoint
CREATE TABLE `userEngagementHistory` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`videoId` int NOT NULL,
	`eventType` enum('view','like','favorite','comment','share','watch_complete') NOT NULL,
	`watchTimeSeconds` int DEFAULT 0,
	`watchPercentage` decimal(5,2) DEFAULT '0.00',
	`createdAt` timestamp NOT NULL DEFAULT (now())
);
--> statement-breakpoint
CREATE TABLE `videoEngagement` (
	`id` int AUTO_INCREMENT NOT NULL,
	`videoId` int NOT NULL,
	`likeCount` int NOT NULL DEFAULT 0,
	`favoriteCount` int NOT NULL DEFAULT 0,
	`commentCount` int NOT NULL DEFAULT 0,
	`shareCount` int NOT NULL DEFAULT 0,
	`watchTimeSeconds` int NOT NULL DEFAULT 0,
	`averageWatchPercentage` decimal(5,2) NOT NULL DEFAULT '0.00',
	`engagementVelocity` decimal(10,2) NOT NULL DEFAULT '0.00',
	`trendingScore` decimal(10,2) NOT NULL DEFAULT '0.00',
	`lastUpdated` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	`createdAt` timestamp NOT NULL DEFAULT (now())
);
--> statement-breakpoint
CREATE TABLE `videoProperties` (
	`id` int AUTO_INCREMENT NOT NULL,
	`videoId` int NOT NULL,
	`duration` int NOT NULL,
	`aspectRatio` varchar(20) NOT NULL,
	`mimeType` varchar(100) NOT NULL,
	`isShort` tinyint NOT NULL DEFAULT 0,
	`isGif` tinyint NOT NULL DEFAULT 0,
	`isVertical` tinyint NOT NULL DEFAULT 0,
	`width` int,
	`height` int,
	`fileSize` int,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP
);
--> statement-breakpoint
CREATE INDEX `categoryMetrics_categoryId_unique` ON `categoryMetrics` (`categoryId`);--> statement-breakpoint
CREATE INDEX `contentSimilarity_videoId1` ON `contentSimilarity` (`videoId1`);--> statement-breakpoint
CREATE INDEX `contentSimilarity_videoId2` ON `contentSimilarity` (`videoId2`);--> statement-breakpoint
CREATE INDEX `creatorSimilarity_creatorId1` ON `creatorSimilarity` (`creatorId1`);--> statement-breakpoint
CREATE INDEX `creatorSimilarity_creatorId2` ON `creatorSimilarity` (`creatorId2`);--> statement-breakpoint
CREATE INDEX `featuredContent_videoId` ON `featuredContent` (`videoId`);--> statement-breakpoint
CREATE INDEX `featuredContent_isActive` ON `featuredContent` (`isActive`);--> statement-breakpoint
CREATE INDEX `featuredContent_startDate` ON `featuredContent` (`startDate`);--> statement-breakpoint
CREATE INDEX `globalTrafficMetrics_date_unique` ON `globalTrafficMetrics` (`date`);--> statement-breakpoint
CREATE INDEX `userEngagementHistory_userId` ON `userEngagementHistory` (`userId`);--> statement-breakpoint
CREATE INDEX `userEngagementHistory_videoId` ON `userEngagementHistory` (`videoId`);--> statement-breakpoint
CREATE INDEX `userEngagementHistory_eventType` ON `userEngagementHistory` (`eventType`);--> statement-breakpoint
CREATE INDEX `userEngagementHistory_createdAt` ON `userEngagementHistory` (`createdAt`);--> statement-breakpoint
CREATE INDEX `videoEngagement_videoId_unique` ON `videoEngagement` (`videoId`);--> statement-breakpoint
CREATE INDEX `videoProperties_videoId_unique` ON `videoProperties` (`videoId`);--> statement-breakpoint
CREATE INDEX `videoProperties_isShort` ON `videoProperties` (`isShort`);--> statement-breakpoint
CREATE INDEX `videoProperties_isGif` ON `videoProperties` (`isGif`);