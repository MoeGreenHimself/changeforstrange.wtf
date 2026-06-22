CREATE TABLE `connectedWallets` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`walletAddress` varchar(255) NOT NULL,
	`chain` enum('ethereum','polygon','solana','arbitrum','optimism','base') NOT NULL,
	`walletType` enum('metamask','walletconnect','coinbase','phantom','ledger') NOT NULL,
	`displayName` varchar(100),
	`balance` varchar(100) NOT NULL DEFAULT '0',
	`isVerified` tinyint NOT NULL DEFAULT 0,
	`verificationSignature` text,
	`isPrimary` tinyint NOT NULL DEFAULT 0,
	`connectedAt` timestamp NOT NULL DEFAULT (now()),
	`disconnectedAt` timestamp,
	`isActive` tinyint NOT NULL DEFAULT 1,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP
);
--> statement-breakpoint
CREATE TABLE `creatorProfileSettings` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`bio` text,
	`website` varchar(500),
	`socialLinks` json,
	`profileVisibility` enum('public','private','followers_only') NOT NULL DEFAULT 'public',
	`allowMessaging` tinyint NOT NULL DEFAULT 1,
	`allowTips` tinyint NOT NULL DEFAULT 1,
	`allowSubscriptions` tinyint NOT NULL DEFAULT 1,
	`twoFactorEnabled` tinyint NOT NULL DEFAULT 0,
	`notificationPreferences` json,
	`payoutMethod` enum('stripe','paypal','bank_transfer','crypto'),
	`payoutEmail` varchar(320),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP
);
--> statement-breakpoint
CREATE TABLE `credentialStore` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`credentialType` enum('oauth_token','wallet_key','api_key','refresh_token') NOT NULL,
	`provider` varchar(100) NOT NULL,
	`encryptedValue` longtext NOT NULL,
	`encryptionAlgorithm` varchar(50) NOT NULL DEFAULT 'aes-256-gcm',
	`expiresAt` timestamp,
	`lastUsedAt` timestamp,
	`isActive` tinyint NOT NULL DEFAULT 1,
	`metadata` json,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP
);
--> statement-breakpoint
CREATE TABLE `oauthSessions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`provider` varchar(100) NOT NULL,
	`accessToken` text NOT NULL,
	`refreshToken` text,
	`tokenType` varchar(50) NOT NULL DEFAULT 'Bearer',
	`expiresIn` int,
	`expiresAt` timestamp NOT NULL,
	`scope` text,
	`idToken` text,
	`isActive` tinyint NOT NULL DEFAULT 1,
	`lastRefreshedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP
);
--> statement-breakpoint
CREATE INDEX `connectedWallets_userId` ON `connectedWallets` (`userId`);--> statement-breakpoint
CREATE INDEX `connectedWallets_walletAddress` ON `connectedWallets` (`walletAddress`);--> statement-breakpoint
CREATE INDEX `connectedWallets_userId_chain` ON `connectedWallets` (`userId`,`chain`);--> statement-breakpoint
CREATE INDEX `connectedWallets_isPrimary` ON `connectedWallets` (`isPrimary`);--> statement-breakpoint
CREATE INDEX `creatorProfileSettings_userId` ON `creatorProfileSettings` (`userId`);--> statement-breakpoint
CREATE INDEX `credentialStore_userId` ON `credentialStore` (`userId`);--> statement-breakpoint
CREATE INDEX `credentialStore_provider` ON `credentialStore` (`provider`);--> statement-breakpoint
CREATE INDEX `credentialStore_userId_provider` ON `credentialStore` (`userId`,`provider`);--> statement-breakpoint
CREATE INDEX `credentialStore_expiresAt` ON `credentialStore` (`expiresAt`);--> statement-breakpoint
CREATE INDEX `oauthSessions_userId` ON `oauthSessions` (`userId`);--> statement-breakpoint
CREATE INDEX `oauthSessions_provider` ON `oauthSessions` (`provider`);--> statement-breakpoint
CREATE INDEX `oauthSessions_userId_provider` ON `oauthSessions` (`userId`,`provider`);--> statement-breakpoint
CREATE INDEX `oauthSessions_expiresAt` ON `oauthSessions` (`expiresAt`);