CREATE TABLE `cockCoinMarketOrders` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`orderType` varchar(10) NOT NULL,
	`amount` int NOT NULL,
	`pricePerCoin` decimal(10,4) NOT NULL,
	`status` varchar(20) NOT NULL DEFAULT 'open',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`filledAt` timestamp
);
--> statement-breakpoint
CREATE TABLE `cockCoinPrices` (
	`id` int AUTO_INCREMENT NOT NULL,
	`priceUSD` decimal(10,4) NOT NULL,
	`priceEUR` decimal(10,4) NOT NULL,
	`marketCap` int,
	`volume24h` int,
	`createdAt` timestamp NOT NULL DEFAULT (now())
);
--> statement-breakpoint
CREATE TABLE `cockCoinTransactions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`fromUserId` int,
	`toUserId` int NOT NULL,
	`amount` int NOT NULL,
	`type` varchar(50) NOT NULL,
	`description` text,
	`videoId` int,
	`createdAt` timestamp NOT NULL DEFAULT (now())
);
--> statement-breakpoint
CREATE TABLE `cockCoinWallets` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`balance` int NOT NULL DEFAULT 0,
	`totalEarned` int NOT NULL DEFAULT 0,
	`totalSpent` int NOT NULL DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP
);
--> statement-breakpoint
CREATE TABLE `exclusiveContent` (
	`id` int AUTO_INCREMENT NOT NULL,
	`videoId` int NOT NULL,
	`creatorId` int NOT NULL,
	`tierLevel` int NOT NULL DEFAULT 1,
	`priceInCockCoin` int NOT NULL,
	`accessibleBy` text,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP
);
--> statement-breakpoint
CREATE INDEX `cockCoinMarketOrders_userId` ON `cockCoinMarketOrders` (`userId`);--> statement-breakpoint
CREATE INDEX `cockCoinMarketOrders_status` ON `cockCoinMarketOrders` (`status`);--> statement-breakpoint
CREATE INDEX `cockCoinMarketOrders_createdAt` ON `cockCoinMarketOrders` (`createdAt`);--> statement-breakpoint
CREATE INDEX `cockCoinPrices_createdAt` ON `cockCoinPrices` (`createdAt`);--> statement-breakpoint
CREATE INDEX `cockCoinTransactions_fromUserId` ON `cockCoinTransactions` (`fromUserId`);--> statement-breakpoint
CREATE INDEX `cockCoinTransactions_toUserId` ON `cockCoinTransactions` (`toUserId`);--> statement-breakpoint
CREATE INDEX `cockCoinTransactions_type` ON `cockCoinTransactions` (`type`);--> statement-breakpoint
CREATE INDEX `cockCoinTransactions_createdAt` ON `cockCoinTransactions` (`createdAt`);--> statement-breakpoint
CREATE INDEX `cockCoinWallets_userId_unique` ON `cockCoinWallets` (`userId`);--> statement-breakpoint
CREATE INDEX `exclusiveContent_videoId_unique` ON `exclusiveContent` (`videoId`);--> statement-breakpoint
CREATE INDEX `exclusiveContent_creatorId` ON `exclusiveContent` (`creatorId`);--> statement-breakpoint
CREATE INDEX `exclusiveContent_tierLevel` ON `exclusiveContent` (`tierLevel`);