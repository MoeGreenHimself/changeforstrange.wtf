ALTER TABLE `userProfiles` ADD `wallpaper` varchar(500);--> statement-breakpoint
ALTER TABLE `userProfiles` ADD `wallpaperPosition` varchar(50) DEFAULT 'center';--> statement-breakpoint
ALTER TABLE `userProfiles` ADD `wallpaperOpacity` int DEFAULT 100;--> statement-breakpoint
ALTER TABLE `userProfiles` ADD `avatarBorder` varchar(50) DEFAULT 'gold';--> statement-breakpoint
ALTER TABLE `userProfiles` ADD `avatarSize` varchar(20) DEFAULT 'large';--> statement-breakpoint
ALTER TABLE `userProfiles` ADD `bannerHeight` int DEFAULT 300;--> statement-breakpoint
ALTER TABLE `userProfiles` ADD `themeColor` varchar(7) DEFAULT '#FFD700';