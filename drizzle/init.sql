CREATE TABLE `ageVerifications` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`verifiedAt` timestamp NOT NULL DEFAULT (now()),
	`expiresAt` timestamp
);
--> statement-breakpoint
CREATE TABLE `categories` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(100) NOT NULL,
	`slug` varchar(100) NOT NULL,
	`description` text,
	`createdAt` timestamp NOT NULL DEFAULT (now())
);
--> statement-breakpoint
CREATE TABLE `commentFlags` (
	`id` int AUTO_INCREMENT NOT NULL,
	`commentId` int NOT NULL,
	`flaggedByUserId` int NOT NULL,
	`flagReason` varchar(255) NOT NULL,
	`flaggedAt` timestamp NOT NULL DEFAULT (now()),
	`resolvedAt` timestamp,
	`resolvedByUserId` int,
	`resolution` varchar(255)
);
--> statement-breakpoint
CREATE TABLE `comments` (
	`id` int AUTO_INCREMENT NOT NULL,
	`videoId` int NOT NULL,
	`userId` int NOT NULL,
	`parentCommentId` int,
	`content` text NOT NULL,
	`isFlagged` tinyint NOT NULL DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	`deletedAt` timestamp
);
--> statement-breakpoint
CREATE TABLE `contentPreferences` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`sfwOnly` tinyint NOT NULL DEFAULT 0,
	`blockedCreators` text NOT NULL,
	`mutedWords` text NOT NULL,
	`allowNotifications` tinyint NOT NULL DEFAULT 1,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP
);
--> statement-breakpoint
CREATE TABLE `followers` (
	`id` int AUTO_INCREMENT NOT NULL,
	`followerId` int NOT NULL,
	`followingId` int NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now())
);
--> statement-breakpoint
CREATE TABLE `notificationPreferences` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`inAppToasts` tinyint NOT NULL DEFAULT 1,
	`pushNotifications` tinyint NOT NULL DEFAULT 1,
	`emailNotifications` tinyint NOT NULL DEFAULT 1,
	`notificationCenter` tinyint NOT NULL DEFAULT 1,
	`videoUploadNotifications` tinyint NOT NULL DEFAULT 1,
	`creatorVerifiedNotifications` tinyint NOT NULL DEFAULT 1,
	`newFollowerNotifications` tinyint NOT NULL DEFAULT 1,
	`commentNotifications` tinyint NOT NULL DEFAULT 1,
	`liveStreamNotifications` tinyint NOT NULL DEFAULT 1,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP
);
--> statement-breakpoint
CREATE TABLE `notifications` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`type` enum('video_upload','creator_verified','new_follower','comment','live_stream','system') NOT NULL,
	`title` varchar(255) NOT NULL,
	`message` text,
	`relatedVideoId` int,
	`relatedUserId` int,
	`isRead` tinyint NOT NULL DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now())
);
--> statement-breakpoint
CREATE TABLE `storageConnections` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`providerId` int NOT NULL,
	`accessToken` text NOT NULL,
	`refreshToken` text,
	`tokenExpiresAt` timestamp,
	`storageQuota` varchar(50),
	`storageUsed` varchar(50),
	`folderPath` varchar(500),
	`isActive` tinyint NOT NULL DEFAULT 1,
	`connectedAt` timestamp NOT NULL DEFAULT (now()),
	`disconnectedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP
);
--> statement-breakpoint
CREATE TABLE `storageProviders` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(100) NOT NULL,
	`type` enum('google_drive','dropbox','onedrive','icloud','terabox','s3','minio','nextcloud') NOT NULL,
	`description` text,
	`clientId` varchar(255),
	`clientSecret` varchar(255),
	`oauthUrl` varchar(500),
	`apiUrl` varchar(500),
	`isActive` tinyint NOT NULL DEFAULT 1,
	`createdAt` timestamp NOT NULL DEFAULT (now())
);
--> statement-breakpoint
CREATE TABLE `streamingProfiles` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`platform` varchar(50) NOT NULL,
	`username` varchar(255) NOT NULL,
	`streamUrl` varchar(500),
	`embedUrl` varchar(500),
	`isActive` tinyint NOT NULL DEFAULT 1,
	`verifiedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP
);
--> statement-breakpoint
CREATE TABLE `uploadJobs` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`storageConnectionId` int NOT NULL,
	`fileName` varchar(500) NOT NULL,
	`fileSize` varchar(50) NOT NULL,
	`mimeType` varchar(100) NOT NULL,
	`uploadProgress` int NOT NULL DEFAULT 0,
	`status` enum('pending','uploading','processing','completed','failed') NOT NULL DEFAULT 'pending',
	`remoteFileId` varchar(500),
	`remoteFileUrl` varchar(1000),
	`errorMessage` text,
	`startedAt` timestamp,
	`completedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP
);
--> statement-breakpoint
CREATE TABLE `userProfiles` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`bio` text,
	`avatar` varchar(500),
	`banner` varchar(500),
	`website` varchar(255),
	`twitter` varchar(100),
	`instagram` varchar(100),
	`tiktok` varchar(100),
	`youtube` varchar(100),
	`followerCount` int NOT NULL DEFAULT 0,
	`followingCount` int NOT NULL DEFAULT 0,
	`totalViews` int NOT NULL DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP
);
--> statement-breakpoint
CREATE TABLE `userRoles` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`creatorRole` enum('consumer','creator','verified_creator','admin') NOT NULL DEFAULT 'consumer',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP
);
--> statement-breakpoint
CREATE TABLE `userVerifications` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`verificationStatus` enum('pending','approved','rejected') NOT NULL DEFAULT 'pending',
	`documentType` enum('passport','driver_license','national_id') NOT NULL,
	`documentUrl` varchar(500) NOT NULL,
	`selfieUrl` varchar(500),
	`addressProofUrl` varchar(500),
	`submittedAt` timestamp NOT NULL DEFAULT (now()),
	`approvedAt` timestamp,
	`rejectionReason` text,
	`isAgeVerified` tinyint NOT NULL DEFAULT 0,
	`ageVerifiedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP
);
--> statement-breakpoint
CREATE TABLE `userWallets` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`walletAddress` varchar(255) NOT NULL,
	`chain` enum('ethereum','polygon','solana','arbitrum','optimism') NOT NULL,
	`balance` varchar(50) NOT NULL DEFAULT '0',
	`connectedAt` timestamp NOT NULL DEFAULT (now()),
	`disconnectedAt` timestamp,
	`isActive` tinyint NOT NULL DEFAULT 1,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP
);
--> statement-breakpoint
CREATE TABLE `users` (
	`id` int AUTO_INCREMENT NOT NULL,
	`openId` varchar(64) NOT NULL,
	`name` text,
	`email` varchar(320),
	`loginMethod` varchar(64),
	`role` enum('user','admin') NOT NULL DEFAULT 'user',
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	`lastSignedIn` timestamp NOT NULL DEFAULT (now())
);
--> statement-breakpoint
CREATE TABLE `videoContentRatings` (
	`id` int AUTO_INCREMENT NOT NULL,
	`videoId` int NOT NULL,
	`rating` enum('sfw','nsfw','restricted') NOT NULL DEFAULT 'sfw',
	`ratedBy` int,
	`ratedAt` timestamp NOT NULL DEFAULT (now()),
	`createdAt` timestamp NOT NULL DEFAULT (now())
);
--> statement-breakpoint
CREATE TABLE `videoMetadata` (
	`id` int AUTO_INCREMENT NOT NULL,
	`videoId` int NOT NULL,
	`uploadJobId` int NOT NULL,
	`title` varchar(255) NOT NULL,
	`description` text,
	`category` varchar(100) NOT NULL,
	`tags` text,
	`duration` int,
	`resolution` varchar(50),
	`codec` varchar(50),
	`bitrate` varchar(50),
	`fps` varchar(10),
	`thumbnail` varchar(1000),
	`isProcessing` tinyint NOT NULL DEFAULT 1,
	`processingProgress` int NOT NULL DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP
);
--> statement-breakpoint
CREATE TABLE `videoTags` (
	`id` int AUTO_INCREMENT NOT NULL,
	`videoId` int NOT NULL,
	`tag` varchar(100) NOT NULL,
	`createdAt` timestamp NOT NULL DEFAULT (now())
);
--> statement-breakpoint
CREATE TABLE `videos` (
	`id` int AUTO_INCREMENT NOT NULL,
	`title` varchar(255) NOT NULL,
	`description` text,
	`creatorId` int NOT NULL,
	`categoryId` int NOT NULL,
	`videoUrl` varchar(512) NOT NULL,
	`thumbnailUrl` varchar(512),
	`duration` int,
	`viewCount` int NOT NULL DEFAULT 0,
	`isLiveStream` tinyint NOT NULL DEFAULT 0,
	`isPublished` tinyint NOT NULL DEFAULT 1,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP
);
--> statement-breakpoint
CREATE INDEX `ageVerifications_userId_unique` ON `ageVerifications` (`userId`);--> statement-breakpoint
CREATE INDEX `categories_name_unique` ON `categories` (`name`);--> statement-breakpoint
CREATE INDEX `categories_slug_unique` ON `categories` (`slug`);--> statement-breakpoint
CREATE INDEX `commentFlags_commentId` ON `commentFlags` (`commentId`);--> statement-breakpoint
CREATE INDEX `commentFlags_flaggedByUserId` ON `commentFlags` (`flaggedByUserId`);--> statement-breakpoint
CREATE INDEX `comments_videoId` ON `comments` (`videoId`);--> statement-breakpoint
CREATE INDEX `comments_userId` ON `comments` (`userId`);--> statement-breakpoint
CREATE INDEX `comments_parentCommentId` ON `comments` (`parentCommentId`);--> statement-breakpoint
CREATE INDEX `contentPreferences_userId_unique` ON `contentPreferences` (`userId`);--> statement-breakpoint
CREATE INDEX `notificationPreferences_userId_unique` ON `notificationPreferences` (`userId`);--> statement-breakpoint
CREATE INDEX `storageProviders_name_unique` ON `storageProviders` (`name`);--> statement-breakpoint
CREATE INDEX `streamingProfiles_userId_unique` ON `streamingProfiles` (`userId`);--> statement-breakpoint
CREATE INDEX `userProfiles_userId_unique` ON `userProfiles` (`userId`);--> statement-breakpoint
CREATE INDEX `userRoles_userId_unique` ON `userRoles` (`userId`);--> statement-breakpoint
CREATE INDEX `userVerifications_userId_unique` ON `userVerifications` (`userId`);--> statement-breakpoint
CREATE INDEX `userWallets_walletAddress_unique` ON `userWallets` (`walletAddress`);--> statement-breakpoint
CREATE INDEX `users_openId_unique` ON `users` (`openId`);--> statement-breakpoint
CREATE INDEX `videoContentRatings_videoId_unique` ON `videoContentRatings` (`videoId`);--> statement-breakpoint
CREATE INDEX `videoMetadata_videoId_unique` ON `videoMetadata` (`videoId`);