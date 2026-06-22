ALTER TABLE `categories` ADD `icon` varchar(50) DEFAULT 'Music' NOT NULL;--> statement-breakpoint
ALTER TABLE `categories` ADD `bannerColor` varchar(50) DEFAULT 'from-pink-500 to-rose-500' NOT NULL;--> statement-breakpoint
ALTER TABLE `categories` ADD `bannerImage` text;--> statement-breakpoint
ALTER TABLE `categories` ADD `isActive` tinyint DEFAULT 1 NOT NULL;--> statement-breakpoint
ALTER TABLE `categories` ADD `displayOrder` int DEFAULT 0 NOT NULL;--> statement-breakpoint
ALTER TABLE `categories` ADD `updatedAt` timestamp DEFAULT (now()) NOT NULL ON UPDATE CURRENT_TIMESTAMP;