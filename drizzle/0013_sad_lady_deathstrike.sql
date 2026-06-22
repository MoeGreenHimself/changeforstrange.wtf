CREATE TABLE `creatorVerifications` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`status` enum('pending','approved','rejected') NOT NULL DEFAULT 'pending',
	`idDocumentUrl` text,
	`idDocumentType` varchar(50),
	`verificationNotes` text,
	`rejectionReason` text,
	`verifiedByAdminId` int,
	`submittedAt` timestamp NOT NULL DEFAULT (now()),
	`reviewedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP
);
--> statement-breakpoint
CREATE INDEX `creatorVerifications_userId` ON `creatorVerifications` (`userId`);--> statement-breakpoint
CREATE INDEX `creatorVerifications_status` ON `creatorVerifications` (`status`);--> statement-breakpoint
CREATE INDEX `creatorVerifications_submittedAt` ON `creatorVerifications` (`submittedAt`);