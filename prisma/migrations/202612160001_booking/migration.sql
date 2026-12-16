-- AlterTable
ALTER TABLE `working_hours` ADD COLUMN `retired` BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE `appointments` ADD COLUMN `needs_notice` BOOLEAN NOT NULL DEFAULT false,
    ADD COLUMN `revision` INTEGER NOT NULL DEFAULT 1;

-- CreateTable
CREATE TABLE `deliveries` (
    `id` CHAR(36) NOT NULL,
    `appointment_id` CHAR(36) NOT NULL,
    `kind` VARCHAR(191) NOT NULL,
    `created_utc` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `delivered_utc` DATETIME(3) NULL,
    `attempts` INTEGER NOT NULL DEFAULT 0,

    INDEX `deliveries_delivered_utc_created_utc_idx`(`delivered_utc`, `created_utc`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `push_devices` (
    `id` CHAR(64) NOT NULL,
    `owner` CHAR(36) NOT NULL,
    `info_enc` LONGBLOB NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
