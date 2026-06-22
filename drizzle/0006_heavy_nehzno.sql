CREATE TABLE `contentNFTs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`creatorId` int NOT NULL,
	`contentId` int NOT NULL,
	`contentType` varchar(50) NOT NULL,
	`tokenId` varchar(255) NOT NULL,
	`contractAddress` varchar(255),
	`metadataUrl` text,
	`imageUrl` text,
	`title` varchar(255) NOT NULL,
	`description` text,
	`priceInCockCoin` int NOT NULL DEFAULT 0,
	`royaltyPercentage` int NOT NULL DEFAULT 10,
	`isForSale` tinyint NOT NULL DEFAULT 0,
	`currentOwner` int NOT NULL,
	`mintedAt` timestamp NOT NULL DEFAULT (now()),
	`createdAt` timestamp NOT NULL DEFAULT (now())
);
--> statement-breakpoint
CREATE TABLE `nftListings` (
	`id` int AUTO_INCREMENT NOT NULL,
	`nftId` int NOT NULL,
	`sellerId` int NOT NULL,
	`priceInCockCoin` int NOT NULL,
	`status` varchar(20) NOT NULL DEFAULT 'active',
	`listedAt` timestamp NOT NULL DEFAULT (now()),
	`soldAt` timestamp,
	`soldTo` int,
	`createdAt` timestamp NOT NULL DEFAULT (now())
);
--> statement-breakpoint
CREATE TABLE `nftOwnership` (
	`id` int AUTO_INCREMENT NOT NULL,
	`nftId` int NOT NULL,
	`previousOwner` int,
	`newOwner` int NOT NULL,
	`transactionType` varchar(50) NOT NULL,
	`priceInCockCoin` int,
	`transactionHash` varchar(255),
	`transferredAt` timestamp NOT NULL DEFAULT (now()),
	`createdAt` timestamp NOT NULL DEFAULT (now())
);
--> statement-breakpoint
CREATE TABLE `nftRoyalties` (
	`id` int AUTO_INCREMENT NOT NULL,
	`nftId` int NOT NULL,
	`creatorId` int NOT NULL,
	`buyerId` int NOT NULL,
	`salePrice` int NOT NULL,
	`royaltyAmount` int NOT NULL,
	`royaltyPercentage` int NOT NULL,
	`status` varchar(20) NOT NULL DEFAULT 'pending',
	`paidAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now())
);
--> statement-breakpoint
CREATE INDEX `contentNFTs_creatorId` ON `contentNFTs` (`creatorId`);--> statement-breakpoint
CREATE INDEX `contentNFTs_contentId` ON `contentNFTs` (`contentId`);--> statement-breakpoint
CREATE INDEX `contentNFTs_contentType` ON `contentNFTs` (`contentType`);--> statement-breakpoint
CREATE INDEX `contentNFTs_tokenId_unique` ON `contentNFTs` (`tokenId`);--> statement-breakpoint
CREATE INDEX `contentNFTs_isForSale` ON `contentNFTs` (`isForSale`);--> statement-breakpoint
CREATE INDEX `contentNFTs_currentOwner` ON `contentNFTs` (`currentOwner`);--> statement-breakpoint
CREATE INDEX `nftListings_nftId` ON `nftListings` (`nftId`);--> statement-breakpoint
CREATE INDEX `nftListings_sellerId` ON `nftListings` (`sellerId`);--> statement-breakpoint
CREATE INDEX `nftListings_status` ON `nftListings` (`status`);--> statement-breakpoint
CREATE INDEX `nftListings_priceInCockCoin` ON `nftListings` (`priceInCockCoin`);--> statement-breakpoint
CREATE INDEX `nftOwnership_nftId` ON `nftOwnership` (`nftId`);--> statement-breakpoint
CREATE INDEX `nftOwnership_previousOwner` ON `nftOwnership` (`previousOwner`);--> statement-breakpoint
CREATE INDEX `nftOwnership_newOwner` ON `nftOwnership` (`newOwner`);--> statement-breakpoint
CREATE INDEX `nftOwnership_transactionType` ON `nftOwnership` (`transactionType`);--> statement-breakpoint
CREATE INDEX `nftRoyalties_nftId` ON `nftRoyalties` (`nftId`);--> statement-breakpoint
CREATE INDEX `nftRoyalties_creatorId` ON `nftRoyalties` (`creatorId`);--> statement-breakpoint
CREATE INDEX `nftRoyalties_buyerId` ON `nftRoyalties` (`buyerId`);--> statement-breakpoint
CREATE INDEX `nftRoyalties_status` ON `nftRoyalties` (`status`);