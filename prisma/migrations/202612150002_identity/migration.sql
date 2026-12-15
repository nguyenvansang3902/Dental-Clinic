-- AlterTable
ALTER TABLE `users` ADD COLUMN `auth_version` INTEGER NOT NULL DEFAULT 0,
    ADD COLUMN `failed` INTEGER NOT NULL DEFAULT 0,
    ADD COLUMN `invite_until` DATETIME(3) NULL,
    ADD COLUMN `locked_until` DATETIME(3) NULL,
    ADD COLUMN `owner_key` VARCHAR(16) NULL,
    ADD COLUMN `totp_step` INTEGER NOT NULL DEFAULT -1;

-- AlterTable
ALTER TABLE `sessions` ADD COLUMN `created_utc` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    ADD COLUMN `device_hash` CHAR(64) NULL,
    ADD COLUMN `last_utc` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3);

-- CreateTable
CREATE TABLE `login_challenges` (
    `token_hash` CHAR(64) NOT NULL,
    `user_id` CHAR(36) NOT NULL,
    `version` INTEGER NOT NULL,
    `setup_enc` LONGBLOB NULL,
    `expires_utc` DATETIME(3) NOT NULL,
    `used_utc` DATETIME(3) NULL,

    INDEX `login_challenges_user_id_expires_utc_idx`(`user_id`, `expires_utc`),
    PRIMARY KEY (`token_hash`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `recovery_codes` (
    `code_hash` CHAR(64) NOT NULL,
    `user_id` CHAR(36) NOT NULL,
    `used_utc` DATETIME(3) NULL,

    INDEX `recovery_codes_user_id_used_utc_idx`(`user_id`, `used_utc`),
    PRIMARY KEY (`code_hash`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateIndex
CREATE UNIQUE INDEX `users_owner_key_key` ON `users`(`owner_key`);

-- CreateIndex
CREATE INDEX `sessions_user_id_scope_revoked_utc_idx` ON `sessions`(`user_id`, `scope`, `revoked_utc`);

-- AddForeignKey
ALTER TABLE `login_challenges` ADD CONSTRAINT `login_challenges_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `recovery_codes` ADD CONSTRAINT `recovery_codes_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;
