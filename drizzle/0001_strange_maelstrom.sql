CREATE TABLE `analysisHistory` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`deviceId` int,
	`uploadedImageUrl` varchar(500) NOT NULL,
	`uploadedImageKey` varchar(255) NOT NULL,
	`detectedDeviceName` varchar(255),
	`detectionConfidence` int,
	`analysisDetails` text,
	`analyzedAt` timestamp NOT NULL DEFAULT (now()),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `analysisHistory_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
CREATE TABLE `devices` (
	`id` int AUTO_INCREMENT NOT NULL,
	`name` varchar(255) NOT NULL,
	`modelNumber` varchar(255) NOT NULL,
	`category` varchar(100) NOT NULL,
	`manufacturer` varchar(255) NOT NULL,
	`manufacturerCountry` varchar(100),
	`manufacturerWebsite` varchar(500),
	`description` text,
	`technicalSpecs` text,
	`usageAreas` text,
	`userProfiles` text,
	`maintenanceIntervals` text,
	`calibrationRequirements` text,
	`safetyWarnings` text,
	`commonIssues` text,
	`userManualUrl` varchar(500),
	`trainingResourcesUrl` varchar(500),
	`imageUrl` varchar(500),
	`imageKey` varchar(255),
	`createdAt` timestamp NOT NULL DEFAULT (now()),
	`updatedAt` timestamp NOT NULL DEFAULT (now()) ON UPDATE CURRENT_TIMESTAMP,
	CONSTRAINT `devices_id` PRIMARY KEY(`id`),
	CONSTRAINT `devices_modelNumber_unique` UNIQUE(`modelNumber`)
);
--> statement-breakpoint
CREATE TABLE `savedDevices` (
	`id` int AUTO_INCREMENT NOT NULL,
	`userId` int NOT NULL,
	`deviceId` int NOT NULL,
	`savedAt` timestamp NOT NULL DEFAULT (now()),
	CONSTRAINT `savedDevices_id` PRIMARY KEY(`id`)
);
--> statement-breakpoint
ALTER TABLE `analysisHistory` ADD CONSTRAINT `analysisHistory_userId_users_id_fk` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `analysisHistory` ADD CONSTRAINT `analysisHistory_deviceId_devices_id_fk` FOREIGN KEY (`deviceId`) REFERENCES `devices`(`id`) ON DELETE set null ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `savedDevices` ADD CONSTRAINT `savedDevices_userId_users_id_fk` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE cascade ON UPDATE no action;--> statement-breakpoint
ALTER TABLE `savedDevices` ADD CONSTRAINT `savedDevices_deviceId_devices_id_fk` FOREIGN KEY (`deviceId`) REFERENCES `devices`(`id`) ON DELETE cascade ON UPDATE no action;