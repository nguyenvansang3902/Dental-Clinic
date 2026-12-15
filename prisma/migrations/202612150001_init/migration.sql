-- CreateTable
CREATE TABLE `users` (
    `id` CHAR(36) NOT NULL,
    `handle` VARCHAR(80) NOT NULL,
    `role` ENUM('OWNER', 'ASSOCIATE') NOT NULL,
    `password_hash` VARCHAR(191) NOT NULL,
    `totp_enc` LONGBLOB NULL,
    `active` BOOLEAN NOT NULL DEFAULT false,
    `created_utc` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `users_handle_key`(`handle`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `staff` (
    `id` CHAR(36) NOT NULL,
    `user_id` CHAR(36) NULL,
    `code` VARCHAR(191) NOT NULL,
    `display_name` VARCHAR(191) NOT NULL,
    `active` BOOLEAN NOT NULL DEFAULT false,

    UNIQUE INDEX `staff_code_key`(`code`),
    UNIQUE INDEX `staff_user_id_key`(`user_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `chairs` (
    `id` CHAR(36) NOT NULL,
    `code` VARCHAR(191) NOT NULL,
    `active` BOOLEAN NOT NULL DEFAULT false,

    UNIQUE INDEX `chairs_code_key`(`code`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `services` (
    `id` CHAR(36) NOT NULL,
    `slug` VARCHAR(191) NOT NULL,
    `name_vi` VARCHAR(191) NOT NULL,
    `service_group` VARCHAR(191) NOT NULL,
    `chair_minutes` INTEGER NOT NULL,
    `cleanup_minutes` INTEGER NOT NULL,
    `booking_mode` ENUM('DIRECT', 'CONSULT_ONLY', 'OFFLINE') NOT NULL,
    `needs_assistant` BOOLEAN NOT NULL,
    `visible` BOOLEAN NOT NULL DEFAULT false,
    `sample` BOOLEAN NOT NULL DEFAULT true,

    UNIQUE INDEX `services_slug_key`(`slug`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `service_staff` (
    `id` CHAR(36) NOT NULL,
    `staff_id` CHAR(36) NOT NULL,
    `service_id` CHAR(36) NOT NULL,
    `duty` ENUM('LEAD', 'ASSIST') NOT NULL,

    UNIQUE INDEX `service_staff_service_id_staff_id_duty_key`(`service_id`, `staff_id`, `duty`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `working_hours` (
    `id` CHAR(36) NOT NULL,
    `staff_id` CHAR(36) NULL,
    `weekday` INTEGER NOT NULL,
    `from_minute` INTEGER NOT NULL,
    `to_minute` INTEGER NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `time_off` (
    `id` CHAR(36) NOT NULL,
    `staff_id` CHAR(36) NULL,
    `chair_id` CHAR(36) NULL,
    `start_utc` DATETIME(3) NOT NULL,
    `end_utc` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `contacts` (
    `id` CHAR(36) NOT NULL,
    `phone_hmac` CHAR(64) NOT NULL,
    `name_enc` LONGBLOB NOT NULL,
    `phone_enc` LONGBLOB NOT NULL,
    `email_enc` LONGBLOB NULL,
    `preferred_locale` ENUM('vi', 'en', 'zh') NOT NULL DEFAULT 'vi',

    UNIQUE INDEX `contacts_phone_hmac_key`(`phone_hmac`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `appointments` (
    `id` CHAR(36) NOT NULL,
    `code` VARCHAR(191) NOT NULL,
    `contact_id` CHAR(36) NOT NULL,
    `service_id` CHAR(36) NOT NULL,
    `lead_staff_id` CHAR(36) NOT NULL,
    `conversation_id` CHAR(36) NULL,
    `status` ENUM('PENDING', 'CONFIRMED', 'ARRIVED', 'COMPLETED', 'REJECTED', 'CANCELLED_BY_PATIENT', 'CANCELLED_BY_CLINIC', 'NO_SHOW', 'EXPIRED') NOT NULL DEFAULT 'PENDING',
    `start_utc` DATETIME(3) NOT NULL,
    `end_utc` DATETIME(3) NOT NULL,
    `blocked_until_utc` DATETIME(3) NOT NULL,
    `warn_at_utc` DATETIME(3) NOT NULL,
    `source` VARCHAR(191) NOT NULL,
    `locale` ENUM('vi', 'en', 'zh') NOT NULL,
    `snapshot` JSON NOT NULL,
    `patient_guardian_enc` LONGBLOB NULL,
    `symptoms_enc` LONGBLOB NULL,
    `recall_due_utc` DATETIME(3) NULL,
    `created_utc` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `appointments_code_key`(`code`),
    INDEX `appointments_contact_id_status_idx`(`contact_id`, `status`),
    INDEX `appointments_status_start_utc_idx`(`status`, `start_utc`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `appointment_slots` (
    `id` CHAR(36) NOT NULL,
    `appointment_id` CHAR(36) NOT NULL,
    `staff_id` CHAR(36) NOT NULL,
    `chair_id` CHAR(36) NULL,
    `slot_utc` DATETIME(3) NOT NULL,
    `duty` ENUM('LEAD', 'ASSIST') NOT NULL,

    UNIQUE INDEX `appointment_slots_staff_id_slot_utc_key`(`staff_id`, `slot_utc`),
    UNIQUE INDEX `appointment_slots_chair_id_slot_utc_key`(`chair_id`, `slot_utc`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `appointment_events` (
    `id` CHAR(36) NOT NULL,
    `appointment_id` CHAR(36) NOT NULL,
    `actor_id` CHAR(36) NULL,
    `event_type` VARCHAR(191) NOT NULL,
    `change_enc` LONGBLOB NULL,
    `created_utc` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `notified_utc` DATETIME(3) NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `appointment_links` (
    `id` CHAR(36) NOT NULL,
    `appointment_id` CHAR(36) NOT NULL,
    `token_hash` CHAR(64) NOT NULL,
    `expires_utc` DATETIME(3) NOT NULL,
    `revoked_utc` DATETIME(3) NULL,

    UNIQUE INDEX `appointment_links_token_hash_key`(`token_hash`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `booking_requests` (
    `id` CHAR(36) NOT NULL,
    `appointment_id` CHAR(36) NULL,
    `scope` VARCHAR(191) NOT NULL,
    `key_hash` CHAR(64) NOT NULL,
    `body_hmac` CHAR(64) NOT NULL,
    `created_utc` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `booking_requests_scope_key_hash_key`(`scope`, `key_hash`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `consents` (
    `id` CHAR(36) NOT NULL,
    `contact_id` CHAR(36) NOT NULL,
    `appointment_id` CHAR(36) NULL,
    `purpose` ENUM('PROCESS', 'REMINDER', 'MARKETING', 'ANALYTICS') NOT NULL,
    `policy_version` VARCHAR(191) NOT NULL,
    `decision` BOOLEAN NOT NULL,
    `recorded_utc` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `conversations` (
    `id` CHAR(36) NOT NULL,
    `contact_id` CHAR(36) NULL,
    `locale` ENUM('vi', 'en', 'zh') NOT NULL,
    `label` VARCHAR(191) NULL,
    `closed_utc` DATETIME(3) NULL,
    `last_read_utc` DATETIME(3) NULL,
    `first_reply_utc` DATETIME(3) NULL,
    `created_utc` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `messages` (
    `id` CHAR(36) NOT NULL,
    `conversation_id` CHAR(36) NOT NULL,
    `sender_id` CHAR(36) NULL,
    `client_message_id` VARCHAR(191) NOT NULL,
    `audience` ENUM('PATIENT', 'INTERNAL') NOT NULL,
    `body_enc` MEDIUMBLOB NOT NULL,
    `created_utc` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `messages_conversation_id_client_message_id_key`(`conversation_id`, `client_message_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `attachments` (
    `id` CHAR(36) NOT NULL,
    `message_id` CHAR(36) NOT NULL,
    `storage_key` VARCHAR(191) NOT NULL,
    `mime` VARCHAR(191) NOT NULL,
    `size` INTEGER NOT NULL,

    UNIQUE INDEX `attachments_storage_key_key`(`storage_key`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `sessions` (
    `id` CHAR(36) NOT NULL,
    `user_id` CHAR(36) NULL,
    `conversation_id` CHAR(36) NULL,
    `token_hash` CHAR(64) NOT NULL,
    `scope` ENUM('ADMIN', 'CHAT') NOT NULL,
    `expires_utc` DATETIME(3) NOT NULL,
    `revoked_utc` DATETIME(3) NULL,

    UNIQUE INDEX `sessions_token_hash_key`(`token_hash`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `price_items` (
    `id` CHAR(36) NOT NULL,
    `service_id` CHAR(36) NOT NULL,
    `name` VARCHAR(191) NOT NULL,
    `mode` ENUM('PUBLIC', 'REQUEST', 'HIDDEN') NOT NULL DEFAULT 'HIDDEN',
    `unit` VARCHAR(191) NOT NULL,
    `price_type` ENUM('FIXED', 'FROM', 'RANGE') NOT NULL,
    `min_vnd` BIGINT NOT NULL,
    `max_vnd` BIGINT NULL,
    `valid_from` DATE NOT NULL,
    `warranty` VARCHAR(191) NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `price_history` (
    `id` CHAR(36) NOT NULL,
    `price_item_id` CHAR(36) NOT NULL,
    `actor_id` CHAR(36) NOT NULL,
    `before_value` JSON NOT NULL,
    `after_value` JSON NOT NULL,
    `created_utc` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `posts` (
    `id` CHAR(36) NOT NULL,
    `author_id` CHAR(36) NOT NULL,
    `slug` VARCHAR(191) NOT NULL,
    `reviewed_utc` DATETIME(3) NULL,
    `visible` BOOLEAN NOT NULL DEFAULT false,

    UNIQUE INDEX `posts_slug_key`(`slug`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `content_blocks` (
    `id` CHAR(36) NOT NULL,
    `post_id` CHAR(36) NULL,
    `staff_id` CHAR(36) NULL,
    `service_id` CHAR(36) NULL,
    `price_item_id` CHAR(36) NULL,
    `page_key` VARCHAR(191) NOT NULL,
    `block_key` VARCHAR(191) NOT NULL,
    `vi_version` INTEGER NOT NULL DEFAULT 1,
    `vi_source` TEXT NOT NULL,
    `visible` BOOLEAN NOT NULL DEFAULT false,

    UNIQUE INDEX `content_blocks_page_key_block_key_key`(`page_key`, `block_key`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `translations` (
    `id` CHAR(36) NOT NULL,
    `block_id` CHAR(36) NOT NULL,
    `locale` ENUM('vi', 'en', 'zh') NOT NULL,
    `source_version` INTEGER NOT NULL,
    `status` ENUM('DRAFT', 'REVIEWED', 'OUTDATED') NOT NULL DEFAULT 'DRAFT',
    `reviewer_id` CHAR(36) NULL,
    `reviewed_utc` DATETIME(3) NULL,
    `translated_text` TEXT NOT NULL,

    UNIQUE INDEX `translations_block_id_locale_source_version_key`(`block_id`, `locale`, `source_version`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `settings` (
    `id` CHAR(36) NOT NULL,
    `name` VARCHAR(191) NOT NULL,
    `value` JSON NOT NULL,
    `actor_id` CHAR(36) NULL,
    `updated_utc` DATETIME(3) NOT NULL,

    UNIQUE INDEX `settings_name_key`(`name`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `audit_logs` (
    `id` CHAR(36) NOT NULL,
    `actor_id` CHAR(36) NULL,
    `action` VARCHAR(191) NOT NULL,
    `resource_type` VARCHAR(191) NOT NULL,
    `resource_id` VARCHAR(191) NULL,
    `created_utc` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `audit_logs_created_utc_idx`(`created_utc`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `staff` ADD CONSTRAINT `staff_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `service_staff` ADD CONSTRAINT `service_staff_staff_id_fkey` FOREIGN KEY (`staff_id`) REFERENCES `staff`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `service_staff` ADD CONSTRAINT `service_staff_service_id_fkey` FOREIGN KEY (`service_id`) REFERENCES `services`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `working_hours` ADD CONSTRAINT `working_hours_staff_id_fkey` FOREIGN KEY (`staff_id`) REFERENCES `staff`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `time_off` ADD CONSTRAINT `time_off_staff_id_fkey` FOREIGN KEY (`staff_id`) REFERENCES `staff`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `time_off` ADD CONSTRAINT `time_off_chair_id_fkey` FOREIGN KEY (`chair_id`) REFERENCES `chairs`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `appointments` ADD CONSTRAINT `appointments_contact_id_fkey` FOREIGN KEY (`contact_id`) REFERENCES `contacts`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `appointments` ADD CONSTRAINT `appointments_service_id_fkey` FOREIGN KEY (`service_id`) REFERENCES `services`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `appointments` ADD CONSTRAINT `appointments_lead_staff_id_fkey` FOREIGN KEY (`lead_staff_id`) REFERENCES `staff`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `appointments` ADD CONSTRAINT `appointments_conversation_id_fkey` FOREIGN KEY (`conversation_id`) REFERENCES `conversations`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `appointment_slots` ADD CONSTRAINT `appointment_slots_appointment_id_fkey` FOREIGN KEY (`appointment_id`) REFERENCES `appointments`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `appointment_slots` ADD CONSTRAINT `appointment_slots_staff_id_fkey` FOREIGN KEY (`staff_id`) REFERENCES `staff`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `appointment_slots` ADD CONSTRAINT `appointment_slots_chair_id_fkey` FOREIGN KEY (`chair_id`) REFERENCES `chairs`(`id`) ON DELETE RESTRICT ON UPDATE RESTRICT;

-- AddForeignKey
ALTER TABLE `appointment_events` ADD CONSTRAINT `appointment_events_appointment_id_fkey` FOREIGN KEY (`appointment_id`) REFERENCES `appointments`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `appointment_events` ADD CONSTRAINT `appointment_events_actor_id_fkey` FOREIGN KEY (`actor_id`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `appointment_links` ADD CONSTRAINT `appointment_links_appointment_id_fkey` FOREIGN KEY (`appointment_id`) REFERENCES `appointments`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `booking_requests` ADD CONSTRAINT `booking_requests_appointment_id_fkey` FOREIGN KEY (`appointment_id`) REFERENCES `appointments`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `consents` ADD CONSTRAINT `consents_contact_id_fkey` FOREIGN KEY (`contact_id`) REFERENCES `contacts`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `consents` ADD CONSTRAINT `consents_appointment_id_fkey` FOREIGN KEY (`appointment_id`) REFERENCES `appointments`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `conversations` ADD CONSTRAINT `conversations_contact_id_fkey` FOREIGN KEY (`contact_id`) REFERENCES `contacts`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `messages` ADD CONSTRAINT `messages_conversation_id_fkey` FOREIGN KEY (`conversation_id`) REFERENCES `conversations`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `messages` ADD CONSTRAINT `messages_sender_id_fkey` FOREIGN KEY (`sender_id`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `attachments` ADD CONSTRAINT `attachments_message_id_fkey` FOREIGN KEY (`message_id`) REFERENCES `messages`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `sessions` ADD CONSTRAINT `sessions_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `sessions` ADD CONSTRAINT `sessions_conversation_id_fkey` FOREIGN KEY (`conversation_id`) REFERENCES `conversations`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `price_items` ADD CONSTRAINT `price_items_service_id_fkey` FOREIGN KEY (`service_id`) REFERENCES `services`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `price_history` ADD CONSTRAINT `price_history_price_item_id_fkey` FOREIGN KEY (`price_item_id`) REFERENCES `price_items`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `price_history` ADD CONSTRAINT `price_history_actor_id_fkey` FOREIGN KEY (`actor_id`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `posts` ADD CONSTRAINT `posts_author_id_fkey` FOREIGN KEY (`author_id`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `content_blocks` ADD CONSTRAINT `content_blocks_post_id_fkey` FOREIGN KEY (`post_id`) REFERENCES `posts`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `content_blocks` ADD CONSTRAINT `content_blocks_staff_id_fkey` FOREIGN KEY (`staff_id`) REFERENCES `staff`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `content_blocks` ADD CONSTRAINT `content_blocks_service_id_fkey` FOREIGN KEY (`service_id`) REFERENCES `services`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `content_blocks` ADD CONSTRAINT `content_blocks_price_item_id_fkey` FOREIGN KEY (`price_item_id`) REFERENCES `price_items`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `translations` ADD CONSTRAINT `translations_block_id_fkey` FOREIGN KEY (`block_id`) REFERENCES `content_blocks`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `translations` ADD CONSTRAINT `translations_reviewer_id_fkey` FOREIGN KEY (`reviewer_id`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `settings` ADD CONSTRAINT `settings_actor_id_fkey` FOREIGN KEY (`actor_id`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `audit_logs` ADD CONSTRAINT `audit_logs_actor_id_fkey` FOREIGN KEY (`actor_id`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- BR-01, BR-02. One chair per lead, assistant blocks staff time only.
ALTER TABLE appointment_slots
  ADD CONSTRAINT valid_duty CHECK ((duty='LEAD' AND chair_id IS NOT NULL) OR (duty='ASSIST' AND chair_id IS NULL)),
  ADD CONSTRAINT aligned_slot CHECK (MOD(MINUTE(slot_utc),15)=0 AND SECOND(slot_utc)=0 AND MICROSECOND(slot_utc)=0);
ALTER TABLE appointments ADD CONSTRAINT valid_interval CHECK (start_utc < end_utc AND end_utc <= blocked_until_utc);
ALTER TABLE working_hours ADD CONSTRAINT valid_hours CHECK (weekday BETWEEN 1 AND 7 AND from_minute >= 0 AND to_minute <= 1440 AND from_minute < to_minute);
ALTER TABLE services ADD CONSTRAINT valid_duration CHECK (chair_minutes > 0 AND cleanup_minutes >= 0);