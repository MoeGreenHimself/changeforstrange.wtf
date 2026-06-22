CREATE TABLE `agreementSignatures` (
	`id` int AUTO_INCREMENT NOT NULL,
	`agreementId` int NOT NULL,
	`performerId` int NOT NULL,
	`signatureUrl` varchar(500) NOT NULL,
	`signatureType` enum('digital','electronic','manual') NOT NULL DEFAULT 'digital',
	`signedAt` timestamp NOT NULL DEFAULT (now()),
	`ipAddress` varchar(50),
	`userAgent` text,
	`isValid` tinyint NOT NULL DEFAULT 1,
	`createdAt` timestamp NOT NULL DEFAULT (now())
);
--> statement-breakpoint
CREATE TABLE `coPerformerAgreements` (
	`id` int AUTO_INCREMENT NOT NULL,
	`collaborationRequestId` int NOT NULL,
	`performer1Id` int NOT NULL,
	`performer2Id` int NOT NULL,
	`collaborationType` enum('duet','collab','joint-stream') NOT NULL,
	`contentTitle` varchar(500) NOT NULL,
	`contentDescription` text,
	`contentUrl` varchar(1000),
	`revenueSplit` int NOT NULL,
	`performer1Share` int NOT NULL,
	`performer2Share` int NOT NULL,
	`totalEarnings` varchar(50) NOT NULL DEFAULT '0',
	`performer1Earnings` varchar(50) NOT NULL DEFAULT '0',
	`performer2Earnings` varchar(50) NOT NULL DEFAULT '0',
	`agreementStatus` enum('draft','pending_signature','signed','completed','disputed') NOT NULL DEFAULT 'draft',
	`performer1SignedAt` timestamp,
	`performer2SignedAt` timestamp,
	`performer1SignatureUrl` varchar(500),
	`performer2SignatureUrl` varchar(500),
	`termsAndConditions` text,
	`paymentTerms` text,
	`disputeReason` text,
	`disputeResolvedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	`completedAt` timestamp
);
--> statement-breakpoint
CREATE TABLE `collaborationEarnings` (
	`id` int AUTO_INCREMENT NOT NULL,
	`agreementId` int NOT NULL,
	`performer1Id` int NOT NULL,
	`performer2Id` int NOT NULL,
	`totalViews` int NOT NULL DEFAULT 0,
	`totalEngagement` int NOT NULL DEFAULT 0,
	`totalEarnings` varchar(50) NOT NULL DEFAULT '0',
	`performer1Earnings` varchar(50) NOT NULL DEFAULT '0',
	`performer2Earnings` varchar(50) NOT NULL,
	`platformFee` varchar(50) NOT NULL DEFAULT '0',
	`paymentStatus` enum('pending','processed','failed','disputed') NOT NULL DEFAULT 'pending',
	`paidAt` timestamp,
	`paymentMethod` varchar(50),
	`transactionId` varchar(255),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP
);
--> statement-breakpoint
CREATE TABLE `collaborationRequests` (
	`id` int AUTO_INCREMENT NOT NULL,
	`requesterId` int NOT NULL,
	`recipientId` int NOT NULL,
	`collaborationType` enum('duet','collab','joint-stream') NOT NULL,
	`message` text,
	`proposedRevenueSplit` int NOT NULL DEFAULT 50,
	`status` enum('pending','accepted','declined','completed') NOT NULL DEFAULT 'pending',
	`sentAt` timestamp NOT NULL DEFAULT (now()),
	`respondedAt` timestamp,
	`completedAt` timestamp,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP
);
--> statement-breakpoint
CREATE INDEX `agreementSignatures_agreementId` ON `agreementSignatures` (`agreementId`);--> statement-breakpoint
CREATE INDEX `agreementSignatures_performerId` ON `agreementSignatures` (`performerId`);--> statement-breakpoint
CREATE INDEX `coPerformerAgreements_performer1Id` ON `coPerformerAgreements` (`performer1Id`);--> statement-breakpoint
CREATE INDEX `coPerformerAgreements_performer2Id` ON `coPerformerAgreements` (`performer2Id`);--> statement-breakpoint
CREATE INDEX `coPerformerAgreements_agreementStatus` ON `coPerformerAgreements` (`agreementStatus`);--> statement-breakpoint
CREATE INDEX `coPerformerAgreements_collaborationRequestId` ON `coPerformerAgreements` (`collaborationRequestId`);--> statement-breakpoint
CREATE INDEX `collaborationEarnings_agreementId` ON `collaborationEarnings` (`agreementId`);--> statement-breakpoint
CREATE INDEX `collaborationEarnings_performer1Id` ON `collaborationEarnings` (`performer1Id`);--> statement-breakpoint
CREATE INDEX `collaborationEarnings_performer2Id` ON `collaborationEarnings` (`performer2Id`);--> statement-breakpoint
CREATE INDEX `collaborationEarnings_paymentStatus` ON `collaborationEarnings` (`paymentStatus`);--> statement-breakpoint
CREATE INDEX `collaborationRequests_requesterId` ON `collaborationRequests` (`requesterId`);--> statement-breakpoint
CREATE INDEX `collaborationRequests_recipientId` ON `collaborationRequests` (`recipientId`);--> statement-breakpoint
CREATE INDEX `collaborationRequests_status` ON `collaborationRequests` (`status`);