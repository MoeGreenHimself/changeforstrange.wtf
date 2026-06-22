CREATE TABLE `creatorNFTs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`creatorId` int NOT NULL,
	`nftType` varchar(50) NOT NULL,
	`tokenId` varchar(255) NOT NULL,
	`contractAddress` varchar(255),
	`metadataUrl` text,
	`imageUrl` text,
	`issuedAt` timestamp NOT NULL DEFAULT (now()),
	`expiresAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now())
);
--> statement-breakpoint
CREATE TABLE `nftMints` (
	`id` int AUTO_INCREMENT NOT NULL,
	`nftId` int NOT NULL,
	`creatorId` int NOT NULL,
	`status` varchar(20) NOT NULL DEFAULT 'pending',
	`transactionHash` varchar(255),
	`errorMessage` text,
	`mintedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now())
);
--> statement-breakpoint
CREATE INDEX `creatorNFTs_creatorId` ON `creatorNFTs` (`creatorId`);--> statement-breakpoint
CREATE INDEX `creatorNFTs_nftType` ON `creatorNFTs` (`nftType`);--> statement-breakpoint
CREATE INDEX `creatorNFTs_tokenId_unique` ON `creatorNFTs` (`tokenId`);--> statement-breakpoint
CREATE INDEX `nftMints_creatorId` ON `nftMints` (`creatorId`);--> statement-breakpoint
CREATE INDEX `nftMints_status` ON `nftMints` (`status`);--> statement-breakpoint
CREATE INDEX `nftMints_transactionHash` ON `nftMints` (`transactionHash`);