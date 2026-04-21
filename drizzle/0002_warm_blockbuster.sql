CREATE TABLE `facebook_interactions` (
	`id` int AUTO_INCREMENT NOT NULL,
	`pageId` varchar(255) NOT NULL,
	`conversationId` int,
	`facebookId` varchar(255) NOT NULL,
	`type` enum('comment','message') NOT NULL,
	`senderName` varchar(255) NOT NULL,
	`senderFacebookId` varchar(255) NOT NULL,
	`content` text NOT NULL,
	`parentId` varchar(255),
	`isReplied` int NOT NULL DEFAULT 0,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `facebook_interactions_id` PRIMARY KEY(`id`),
	CONSTRAINT `facebook_interactions_facebookId_unique` UNIQUE(`facebookId`)
);
--> statement-breakpoint
CREATE TABLE `facebook_pages` (
	`id` int AUTO_INCREMENT NOT NULL,
	`agentId` int NOT NULL,
	`pageId` varchar(255) NOT NULL,
	`pageName` varchar(255) NOT NULL,
	`accessToken` text NOT NULL,
	`isActive` int NOT NULL DEFAULT 1,
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `facebook_pages_id` PRIMARY KEY(`id`),
	CONSTRAINT `facebook_pages_pageId_unique` UNIQUE(`pageId`)
);
--> statement-breakpoint
ALTER TABLE `facebook_interactions` ADD CONSTRAINT `facebook_interactions_conversationId_conversations_id_fk` FOREIGN KEY (`conversationId`) REFERENCES `conversations`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `facebook_pages` ADD CONSTRAINT `facebook_pages_agentId_agents_id_fk` FOREIGN KEY (`agentId`) REFERENCES `agents`(`id`) ON DELETE cascade ON UPDATE no action;