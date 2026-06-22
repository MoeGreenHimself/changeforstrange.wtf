CREATE TABLE `cockCoinPurchases` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`amount` int NOT NULL,
	`priceInFiat` decimal(10,2) NOT NULL,
	`currency` varchar(10) NOT NULL,
	`stripePaymentIntentId` varchar(255) NOT NULL,
	`status` varchar(20) NOT NULL DEFAULT 'pending',
	`completedAt` timestamp,
	`refundedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP
);
--> statement-breakpoint
CREATE TABLE `exchangeRates` (
	`id` int AUTO_INCREMENT NOT NULL,
	`currency` varchar(10) NOT NULL,
	`cockCoinPrice` decimal(10,2) NOT NULL,
	`lastUpdated` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	`createdAt` timestamp NOT NULL DEFAULT (now())
);
--> statement-breakpoint
CREATE INDEX `cockCoinPurchases_userId` ON `cockCoinPurchases` (`userId`);--> statement-breakpoint
CREATE INDEX `cockCoinPurchases_status` ON `cockCoinPurchases` (`status`);--> statement-breakpoint
CREATE INDEX `cockCoinPurchases_stripePaymentIntentId_unique` ON `cockCoinPurchases` (`stripePaymentIntentId`);--> statement-breakpoint
CREATE INDEX `exchangeRates_currency_unique` ON `exchangeRates` (`currency`);