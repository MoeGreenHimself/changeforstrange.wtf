CREATE TABLE `searchAnalytics` (
	`id` int AUTO_INCREMENT NOT NULL,
	`creatorId` int NOT NULL,
	`videoId` int NOT NULL,
	`searchTerm` varchar(255) NOT NULL,
	`eventType` enum('impression','click') NOT NULL,
	`position` int,
	`timestamp` timestamp NOT NULL DEFAULT (now()),
	`sessionId` varchar(100),
	`userId` int
);
--> statement-breakpoint
CREATE TABLE `searchPerformanceDaily` (
	`id` int AUTO_INCREMENT NOT NULL,
	`creatorId` int NOT NULL,
	`date` varchar(10) NOT NULL,
	`totalImpressions` int NOT NULL DEFAULT 0,
	`totalClicks` int NOT NULL DEFAULT 0,
	`ctr` decimal(5,2) NOT NULL DEFAULT '0.00',
	`uniqueSearchTerms` int NOT NULL DEFAULT 0,
	`uniqueUsers` int NOT NULL DEFAULT 0,
	`topSearchTerm` varchar(255)
);
--> statement-breakpoint
CREATE TABLE `searchTermMetrics` (
	`id` int AUTO_INCREMENT NOT NULL,
	`creatorId` int NOT NULL,
	`searchTerm` varchar(255) NOT NULL,
	`totalImpressions` int NOT NULL DEFAULT 0,
	`totalClicks` int NOT NULL DEFAULT 0,
	`ctr` decimal(5,2) NOT NULL DEFAULT '0.00',
	`avgPosition` decimal(5,2) NOT NULL DEFAULT '0.00',
	`uniqueUsers` int NOT NULL DEFAULT 0,
	`topVideoId` int,
	`lastUpdated` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP
);
--> statement-breakpoint
CREATE TABLE `searchTermTrends` (
	`id` int AUTO_INCREMENT NOT NULL,
	`creatorId` int NOT NULL,
	`searchTerm` varchar(255) NOT NULL,
	`date` varchar(10) NOT NULL,
	`impressions` int NOT NULL DEFAULT 0,
	`clicks` int NOT NULL DEFAULT 0,
	`ctr` decimal(5,2) NOT NULL DEFAULT '0.00',
	`uniqueUsers` int NOT NULL DEFAULT 0
);
--> statement-breakpoint
CREATE INDEX `searchAnalytics_creatorId` ON `searchAnalytics` (`creatorId`);--> statement-breakpoint
CREATE INDEX `searchAnalytics_videoId` ON `searchAnalytics` (`videoId`);--> statement-breakpoint
CREATE INDEX `searchAnalytics_searchTerm` ON `searchAnalytics` (`searchTerm`);--> statement-breakpoint
CREATE INDEX `searchAnalytics_timestamp` ON `searchAnalytics` (`timestamp`);--> statement-breakpoint
CREATE INDEX `searchAnalytics_creatorId_timestamp` ON `searchAnalytics` (`creatorId`,`timestamp`);--> statement-breakpoint
CREATE INDEX `searchPerformanceDaily_creatorId` ON `searchPerformanceDaily` (`creatorId`);--> statement-breakpoint
CREATE INDEX `searchPerformanceDaily_date` ON `searchPerformanceDaily` (`date`);--> statement-breakpoint
CREATE INDEX `searchPerformanceDaily_creatorId_date` ON `searchPerformanceDaily` (`creatorId`,`date`);--> statement-breakpoint
CREATE INDEX `searchTermMetrics_creatorId` ON `searchTermMetrics` (`creatorId`);--> statement-breakpoint
CREATE INDEX `searchTermMetrics_searchTerm` ON `searchTermMetrics` (`searchTerm`);--> statement-breakpoint
CREATE INDEX `searchTermMetrics_creatorId_searchTerm` ON `searchTermMetrics` (`creatorId`,`searchTerm`);--> statement-breakpoint
CREATE INDEX `searchTermMetrics_totalClicks` ON `searchTermMetrics` (`totalClicks`);--> statement-breakpoint
CREATE INDEX `searchTermTrends_creatorId` ON `searchTermTrends` (`creatorId`);--> statement-breakpoint
CREATE INDEX `searchTermTrends_searchTerm` ON `searchTermTrends` (`searchTerm`);--> statement-breakpoint
CREATE INDEX `searchTermTrends_date` ON `searchTermTrends` (`date`);--> statement-breakpoint
CREATE INDEX `searchTermTrends_creatorId_date` ON `searchTermTrends` (`creatorId`,`date`);