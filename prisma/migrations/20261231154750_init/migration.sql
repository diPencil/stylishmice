-- CreateTable
CREATE TABLE `users` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `role_id` BIGINT NULL,
    `name` VARCHAR(255) NULL,
    `email` VARCHAR(255) NOT NULL,
    `phone` VARCHAR(255) NULL,
    `country_code` VARCHAR(255) NULL,
    `country_name` VARCHAR(255) NULL,
    `password` VARCHAR(255) NULL,
    `password_hash` VARCHAR(255) NULL,
    `status` ENUM('active', 'inactive', 'suspended') NOT NULL DEFAULT 'active',
    `preferred_language` VARCHAR(255) NOT NULL DEFAULT 'en',
    `email_verified_at` DATETIME(3) NULL,
    `remember_token` VARCHAR(255) NULL,
    `created_at` DATETIME(3) NULL,
    `updated_at` DATETIME(3) NULL,
    `last_login_at` DATETIME(3) NULL,
    `gender` VARCHAR(255) NULL,
    `username` VARCHAR(255) NULL,
    `avatar_url` VARCHAR(500) NULL,
    `notes` TEXT NULL,

    UNIQUE INDEX `users_email_key`(`email`),
    INDEX `fk_users_role`(`role_id`),
    INDEX `users_email_unique`(`email`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `roles` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `code` VARCHAR(255) NOT NULL,
    `name` VARCHAR(255) NULL,
    `name_en` VARCHAR(255) NULL,
    `name_ar` VARCHAR(255) NULL,
    `description` TEXT NULL,
    `is_system` BOOLEAN NOT NULL DEFAULT false,
    `created_at` DATETIME(3) NULL,

    UNIQUE INDEX `roles_code_key`(`code`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `role_permissions` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `role_id` BIGINT NOT NULL,
    `permission_key` VARCHAR(255) NOT NULL,
    `allowed` BOOLEAN NOT NULL DEFAULT false,
    `created_at` DATETIME(3) NULL,
    `updated_at` DATETIME(3) NULL,

    INDEX `role_permissions_role_id_index`(`role_id`),
    UNIQUE INDEX `role_permissions_role_id_permission_key_unique`(`role_id`, `permission_key`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `venues` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `name_en` VARCHAR(255) NULL,
    `name_ar` VARCHAR(255) NULL,
    `city_en` VARCHAR(255) NULL,
    `city_ar` VARCHAR(255) NULL,
    `address_en` VARCHAR(255) NULL,
    `address_ar` VARCHAR(255) NULL,
    `capacity` INTEGER NULL,
    `created_at` DATETIME(3) NULL,
    `updated_at` DATETIME(3) NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `events` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `slug` VARCHAR(255) NOT NULL,
    `title_en` VARCHAR(255) NULL,
    `title_ar` VARCHAR(255) NULL,
    `summary_en` VARCHAR(255) NULL,
    `summary_ar` VARCHAR(255) NULL,
    `description_en` TEXT NULL,
    `description_ar` TEXT NULL,
    `type` VARCHAR(255) NULL,
    `status` ENUM('draft', 'published', 'cancelled', 'deleted') NOT NULL DEFAULT 'draft',
    `venue_id` BIGINT NULL,
    `organizer_id` BIGINT NULL,
    `starts_at` DATETIME(3) NULL,
    `ends_at` DATETIME(3) NULL,
    `timezone` VARCHAR(255) NULL,
    `cover_image_url` VARCHAR(500) NULL,
    `banner_image_url` VARCHAR(500) NULL,
    `event_details_image_url` VARCHAR(500) NULL,
    `gallery_json` TEXT NULL,
    `google_maps_url` VARCHAR(500) NULL,
    `registration_starts_at` DATETIME(3) NULL,
    `registration_ends_at` DATETIME(3) NULL,
    `public_registration_enabled` BOOLEAN NOT NULL DEFAULT true,
    `registration_approval_mode` VARCHAR(255) NOT NULL DEFAULT 'automatic',
    `registration_access` VARCHAR(255) NOT NULL DEFAULT 'guest_allowed',
    `max_tickets_per_checkout` INTEGER NOT NULL DEFAULT 4,
    `max_attendees` INTEGER NOT NULL DEFAULT 100,
    `capacity_hold_hours_override` INTEGER NULL,
    `manual_payment_enabled` BOOLEAN NOT NULL DEFAULT false,
    `is_active` BOOLEAN NOT NULL DEFAULT true,
    `created_at` DATETIME(3) NULL,
    `updated_at` DATETIME(3) NULL,
    `deleted_at` DATETIME(3) NULL,
    `capacity` INTEGER NULL,
    `location_en` VARCHAR(255) NULL,
    `location_ar` VARCHAR(255) NULL,
    `organizer_name` VARCHAR(255) NULL,
    `city_name` VARCHAR(255) NULL,
    `venue_name` VARCHAR(255) NULL,
    `seo_title` VARCHAR(255) NULL,
    `seo_description` TEXT NULL,
    `seo_keywords` TEXT NULL,
    `agenda_ar` TEXT NULL,
    `agenda_en` TEXT NULL,
    `checkin_notes_ar` TEXT NULL,
    `checkin_notes_en` TEXT NULL,
    `ticket_terms_ar` TEXT NULL,
    `ticket_terms_en` TEXT NULL,
    `catalogs_json` TEXT NULL,
    `target_all_specialties` BOOLEAN NOT NULL DEFAULT true,
    `event_pdf_url` VARCHAR(500) NULL,

    UNIQUE INDEX `events_slug_key`(`slug`),
    INDEX `events_venue_id_index`(`venue_id`),
    INDEX `events_organizer_id_index`(`organizer_id`),
    INDEX `events_slug_unique`(`slug`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `event_specialty` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `event_id` BIGINT NOT NULL,
    `specialty_id` BIGINT NOT NULL,

    INDEX `event_specialty_event_id_index`(`event_id`),
    INDEX `event_specialty_specialty_id_index`(`specialty_id`),
    UNIQUE INDEX `event_specialty_event_id_specialty_id_unique`(`event_id`, `specialty_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `specialties` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `name_en` VARCHAR(255) NULL,
    `name_ar` VARCHAR(255) NULL,
    `is_active` BOOLEAN NOT NULL DEFAULT true,
    `created_at` DATETIME(3) NULL,
    `updated_at` DATETIME(3) NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `event_staff_assignments` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `event_id` BIGINT NOT NULL,
    `user_id` BIGINT NOT NULL,
    `is_active` BOOLEAN NOT NULL DEFAULT true,
    `created_at` DATETIME(3) NULL,
    `updated_at` DATETIME(3) NULL,

    INDEX `event_staff_assignments_event_id_index`(`event_id`),
    INDEX `event_staff_assignments_user_id_index`(`user_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `ticket_types` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `event_id` BIGINT NOT NULL,
    `name_en` VARCHAR(255) NULL,
    `name_ar` VARCHAR(255) NULL,
    `description_en` TEXT NULL,
    `description_ar` TEXT NULL,
    `is_active` BOOLEAN NOT NULL DEFAULT true,
    `quota` INTEGER NULL,
    `price` DECIMAL(65, 30) NOT NULL DEFAULT 0,
    `per_order_limit` INTEGER NULL,
    `created_at` DATETIME(3) NULL,
    `updated_at` DATETIME(3) NULL,
    `deleted_at` DATETIME(3) NULL,

    INDEX `ticket_types_event_id_index`(`event_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `ticket_price_periods` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `ticket_type_id` BIGINT NOT NULL,
    `label_en` VARCHAR(255) NULL,
    `label_ar` VARCHAR(255) NULL,
    `price` DECIMAL(65, 30) NOT NULL DEFAULT 0,
    `price_egp` DECIMAL(65, 30) NOT NULL DEFAULT 0,
    `price_usd` DECIMAL(65, 30) NOT NULL DEFAULT 0,
    `currency` VARCHAR(10) NULL DEFAULT 'USD',
    `starts_at` DATETIME(3) NULL,
    `ends_at` DATETIME(3) NULL,
    `is_active` BOOLEAN NOT NULL DEFAULT true,
    `created_at` DATETIME(3) NULL,
    `updated_at` DATETIME(3) NULL,

    INDEX `ticket_price_periods_ticket_type_id_index`(`ticket_type_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `registrations` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `registration_number` VARCHAR(255) NULL,
    `event_id` BIGINT NOT NULL,
    `doctor_id` BIGINT NULL,
    `ticket_type_id` BIGINT NULL,
    `order_id` BIGINT NULL,
    `selected_price_period_id` BIGINT NULL,
    `registration_status` ENUM('pending_payment', 'pending_verification', 'approved', 'rejected', 'expired', 'cancelled', 'refunded') NOT NULL DEFAULT 'pending_payment',
    `payment_status` VARCHAR(255) NULL,
    `selected_currency` VARCHAR(10) NULL,
    `selected_price` DECIMAL(65, 30) NOT NULL DEFAULT 0,
    `payment_reference` VARCHAR(255) NULL,
    `payment_proof_url` VARCHAR(500) NULL,
    `idempotency_key` VARCHAR(255) NULL,
    `ticket_quantity` INTEGER NULL,
    `customer_name` VARCHAR(255) NULL,
    `customer_email` VARCHAR(255) NULL,
    `capacity_reservation_status` ENUM('active', 'held', 'expired', 'released') NOT NULL DEFAULT 'active',
    `reservation_expires_at` DATETIME(3) NULL,
    `capacity_released_at` DATETIME(3) NULL,
    `capacity_release_reason` VARCHAR(255) NULL,
    `payment_reviewed_by_user_id` BIGINT NULL,
    `payment_reviewed_at` DATETIME(3) NULL,
    `payment_rejection_reason` TEXT NULL,
    `source` VARCHAR(50) NULL,
    `created_by_user_id` BIGINT NULL,
    `created_at` DATETIME(3) NULL,
    `updated_at` DATETIME(3) NULL,

    INDEX `registrations_event_id_index`(`event_id`),
    INDEX `registrations_doctor_id_index`(`doctor_id`),
    INDEX `registrations_ticket_type_id_index`(`ticket_type_id`),
    INDEX `registrations_order_id_index`(`order_id`),
    INDEX `registrations_selected_price_period_id_index`(`selected_price_period_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `orders` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `order_number` VARCHAR(255) NULL,
    `status` ENUM('pending', 'paid', 'cancelled', 'refunded') NOT NULL DEFAULT 'pending',
    `subtotal` DECIMAL(65, 30) NOT NULL DEFAULT 0,
    `total` DECIMAL(65, 30) NOT NULL DEFAULT 0,
    `currency` VARCHAR(10) NULL,
    `payment_method` VARCHAR(255) NULL,
    `payment_reference` VARCHAR(255) NULL,
    `payment_proof_url` VARCHAR(500) NULL,
    `customer_email` VARCHAR(255) NULL,
    `customer_name` VARCHAR(255) NULL,
    `customer_phone` VARCHAR(255) NULL,
    `amount` DECIMAL(65, 30) NOT NULL DEFAULT 0,
    `grand_total` DECIMAL(65, 30) NULL,
    `event_id` BIGINT NULL,
    `customer_id` BIGINT NULL,
    `created_at` DATETIME(3) NULL,
    `updated_at` DATETIME(3) NULL,

    INDEX `orders_customer_id_index`(`customer_id`),
    INDEX `orders_event_id_index`(`event_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `attendees` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `event_id` BIGINT NOT NULL,
    `registration_id` BIGINT NULL,
    `ticket_type_id` BIGINT NULL,
    `order_id` BIGINT NULL,
    `attendee_number` VARCHAR(255) NULL,
    `full_name` VARCHAR(255) NULL,
    `email` VARCHAR(255) NULL,
    `mobile` VARCHAR(255) NULL,
    `phone` VARCHAR(255) NULL,
    `qr_status` VARCHAR(255) NOT NULL DEFAULT 'active',
    `qr_token` VARCHAR(255) NULL,
    `checked_in_at` DATETIME(3) NULL,
    `first_name` VARCHAR(255) NULL,
    `last_name` VARCHAR(255) NULL,
    `name` VARCHAR(255) NULL,
    `job_title` VARCHAR(255) NULL,
    `organization` VARCHAR(255) NULL,
    `certificate_issued_at` DATETIME(3) NULL,
    `created_at` DATETIME(3) NULL,
    `updated_at` DATETIME(3) NULL,

    INDEX `attendees_event_id_index`(`event_id`),
    INDEX `attendees_registration_id_index`(`registration_id`),
    INDEX `attendees_ticket_type_id_index`(`ticket_type_id`),
    INDEX `attendees_order_id_index`(`order_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `attendee_daily_checkins` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `attendee_id` BIGINT NOT NULL,
    `event_id` BIGINT NOT NULL,
    `checkin_date` DATE NOT NULL,
    `created_at` DATETIME(3) NULL,
    `updated_at` DATETIME(3) NULL,

    INDEX `attendee_daily_checkins_attendee_id_index`(`attendee_id`),
    INDEX `attendee_daily_checkins_event_id_index`(`event_id`),
    UNIQUE INDEX `attendee_daily_checkins_attendee_id_event_id_checkin_date_unique`(`attendee_id`, `event_id`, `checkin_date`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `generated_tickets` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `registration_id` BIGINT NULL,
    `attendee_id` BIGINT NULL,
    `ticket_number` VARCHAR(255) NULL,
    `qr_token` VARCHAR(255) NULL,
    `pdf_url` VARCHAR(500) NULL,
    `generated_at` DATETIME(3) NULL,
    `created_at` DATETIME(3) NULL,
    `updated_at` DATETIME(3) NULL,

    INDEX `generated_tickets_registration_id_index`(`registration_id`),
    INDEX `generated_tickets_attendee_id_index`(`attendee_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `doctors` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `user_id` BIGINT NULL,
    `full_name` VARCHAR(255) NULL,
    `email` VARCHAR(255) NULL,
    `mobile` VARCHAR(255) NULL,
    `address` TEXT NULL,
    `country_code` VARCHAR(255) NULL,
    `country_name` VARCHAR(255) NULL,
    `city` VARCHAR(255) NULL,
    `specialty` VARCHAR(255) NOT NULL DEFAULT 'N/A',
    `specialty_id` BIGINT NULL,
    `nationality` VARCHAR(255) NULL,
    `preferred_language` VARCHAR(255) NULL,
    `status` VARCHAR(255) NULL DEFAULT 'active',
    `license_number` VARCHAR(255) NULL,
    `created_at` DATETIME(3) NULL,
    `updated_at` DATETIME(3) NULL,

    UNIQUE INDEX `doctors_user_id_key`(`user_id`),
    UNIQUE INDEX `doctors_email_key`(`email`),
    INDEX `doctors_user_id_index`(`user_id`),
    INDEX `doctors_email_unique`(`email`),
    INDEX `doctors_specialty_id_index`(`specialty_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `certificate_templates` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `event_id` BIGINT NULL,
    `name` VARCHAR(255) NULL,
    `name_en` VARCHAR(255) NULL,
    `name_ar` VARCHAR(255) NULL,
    `html_template` TEXT NULL,
    `background_image_url` VARCHAR(500) NULL,
    `is_default` BOOLEAN NOT NULL DEFAULT false,
    `is_active` BOOLEAN NOT NULL DEFAULT true,
    `template_type` ENUM('certificate', 'event_card') NOT NULL DEFAULT 'certificate',
    `template_url` VARCHAR(500) NULL,
    `field_positions_json` TEXT NULL,
    `template_key` VARCHAR(255) NULL,
    `config_json` TEXT NULL,
    `created_at` DATETIME(3) NULL,
    `updated_at` DATETIME(3) NULL,

    INDEX `certificate_templates_event_id_index`(`event_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `certificates` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `attendee_id` BIGINT NULL,
    `event_id` BIGINT NULL,
    `template_id` BIGINT NULL,
    `certificate_number` VARCHAR(255) NULL,
    `status` ENUM('pending', 'issued', 'failed') NOT NULL DEFAULT 'pending',
    `file_url` VARCHAR(500) NULL,
    `pdf_url` VARCHAR(500) NULL,
    `issued_at` DATETIME(3) NULL,
    `created_at` DATETIME(3) NULL,
    `updated_at` DATETIME(3) NULL,

    INDEX `certificates_attendee_id_index`(`attendee_id`),
    INDEX `certificates_event_id_index`(`event_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `event_card_templates` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `event_id` BIGINT NULL,
    `name` VARCHAR(255) NULL,
    `name_en` VARCHAR(255) NULL,
    `name_ar` VARCHAR(255) NULL,
    `html_template` TEXT NULL,
    `background_image_url` VARCHAR(500) NULL,
    `is_default` BOOLEAN NOT NULL DEFAULT false,
    `is_active` BOOLEAN NOT NULL DEFAULT true,
    `templateType` ENUM('certificate', 'event_card') NOT NULL DEFAULT 'event_card',
    `template_url` VARCHAR(500) NULL,
    `field_positions_json` TEXT NULL,
    `template_key` VARCHAR(255) NULL,
    `config_json` TEXT NULL,
    `created_by_user_id` BIGINT NULL,
    `user_id` BIGINT NULL,
    `created_at` DATETIME(3) NULL,
    `updated_at` DATETIME(3) NULL,

    INDEX `event_card_templates_event_id_index`(`event_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `event_cards` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `event_id` BIGINT NULL,
    `attendee_id` BIGINT NULL,
    `template_id` BIGINT NULL,
    `template_key` VARCHAR(255) NULL,
    `card_number` VARCHAR(255) NULL,
    `image_url` VARCHAR(500) NULL,
    `file_url` VARCHAR(500) NULL,
    `template_json` TEXT NULL,
    `config_json` TEXT NULL,
    `created_at` DATETIME(3) NULL,
    `updated_at` DATETIME(3) NULL,

    INDEX `event_cards_event_id_index`(`event_id`),
    INDEX `event_cards_attendee_id_index`(`attendee_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `public_checkout_sessions` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `session_key` VARCHAR(255) NOT NULL,
    `event_id` BIGINT NULL,
    `registration_id` BIGINT NULL,
    `ticket_type_id` BIGINT NULL,
    `customer_email` VARCHAR(255) NULL,
    `payload_hash` VARCHAR(64) NULL,
    `confirmation_token_hash` VARCHAR(64) NULL,
    `confirmation_token_expires_at` DATETIME(3) NULL,
    `expires_at` DATETIME(3) NULL,
    `confirmed_at` DATETIME(3) NULL,
    `response_json` TEXT NULL,
    `status` ENUM('pending', 'confirmed', 'expired') NOT NULL DEFAULT 'pending',
    `created_at` DATETIME(3) NULL,
    `updated_at` DATETIME(3) NULL,

    UNIQUE INDEX `public_checkout_sessions_session_key_key`(`session_key`),
    INDEX `public_checkout_sessions_event_id_index`(`event_id`),
    INDEX `public_checkout_sessions_registration_id_index`(`registration_id`),
    INDEX `public_checkout_sessions_ticket_type_id_index`(`ticket_type_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `reviews` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `event_id` BIGINT NOT NULL,
    `attendee_id` BIGINT NULL,
    `customer_id` BIGINT NULL,
    `rating` INTEGER NULL,
    `title` VARCHAR(255) NULL,
    `comment` TEXT NULL,
    `status` ENUM('pending', 'approved', 'rejected') NOT NULL DEFAULT 'pending',
    `created_at` DATETIME(3) NULL,
    `updated_at` DATETIME(3) NULL,

    INDEX `reviews_event_id_index`(`event_id`),
    INDEX `reviews_attendee_id_index`(`attendee_id`),
    INDEX `reviews_customer_id_index`(`customer_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `contact_inquiries` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `reference_code` VARCHAR(255) NULL,
    `full_name` VARCHAR(255) NULL,
    `email` VARCHAR(255) NULL,
    `phone` VARCHAR(255) NULL,
    `phone_country_code` VARCHAR(10) NULL,
    `phone_number` VARCHAR(255) NULL,
    `inquiry_type` VARCHAR(255) NULL,
    `subject` VARCHAR(255) NULL,
    `message` TEXT NULL,
    `status` ENUM('new', 'in_progress', 'resolved', 'closed') NOT NULL DEFAULT 'new',
    `source_page` VARCHAR(255) NULL,
    `consent_accepted_at` DATETIME(3) NULL,
    `admin_notes` TEXT NULL,
    `company` VARCHAR(255) NULL,
    `preferred_contact_method` VARCHAR(50) NULL,
    `event_date` DATETIME(3) NULL,
    `event_city` VARCHAR(255) NULL,
    `consent_version` VARCHAR(255) NULL,
    `expected_attendees` INTEGER NULL,
    `resolved_at` DATETIME(3) NULL,
    `created_at` DATETIME(3) NULL,
    `updated_at` DATETIME(3) NULL,
    `userId` BIGINT NULL,

    INDEX `contact_inquiries_user_id_index`(`userId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `contact_inquiries_reference_counter` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `counter_date` VARCHAR(255) NOT NULL,
    `last_number` BOOLEAN NOT NULL DEFAULT false,

    UNIQUE INDEX `contact_inquiries_reference_counter_counter_date_key`(`counter_date`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `kiosk_search_logs` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `event_id` BIGINT NULL,
    `user_id` BIGINT NULL,
    `query` VARCHAR(255) NULL,
    `result_count` INTEGER NULL,
    `created_at` DATETIME(3) NULL,
    `updated_at` DATETIME(3) NULL,

    INDEX `kiosk_search_logs_event_id_index`(`event_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `bank_accounts` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `bank_name` VARCHAR(255) NULL,
    `account_name` VARCHAR(255) NULL,
    `account_number` VARCHAR(255) NULL,
    `iban` VARCHAR(255) NULL,
    `currency` VARCHAR(10) NULL,
    `is_active` BOOLEAN NOT NULL DEFAULT true,
    `swift_code` VARCHAR(255) NULL,
    `created_at` DATETIME(3) NULL,
    `updated_at` DATETIME(3) NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `payment_methods` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `name_en` VARCHAR(255) NULL,
    `name_ar` VARCHAR(255) NULL,
    `type` VARCHAR(50) NULL,
    `currency` VARCHAR(10) NULL,
    `is_active` BOOLEAN NOT NULL DEFAULT true,
    `config_json` TEXT NULL,
    `sort_order` INTEGER NULL,
    `created_at` DATETIME(3) NULL,
    `updated_at` DATETIME(3) NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `project_settings` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `setting_key` VARCHAR(255) NOT NULL,
    `setting_value` TEXT NULL,
    `value` TEXT NULL,
    `created_at` DATETIME(3) NULL,
    `updated_at` DATETIME(3) NULL,

    UNIQUE INDEX `project_settings_setting_key_key`(`setting_key`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `audit_logs` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `user_id` BIGINT NULL,
    `action` VARCHAR(255) NULL,
    `entity_type` VARCHAR(255) NULL,
    `entity_id` BIGINT NULL,
    `metadata` TEXT NULL,
    `metadata_json` TEXT NULL,
    `ip_address` VARCHAR(255) NULL,
    `user_agent` TEXT NULL,
    `created_at` DATETIME(3) NULL,
    `updated_at` DATETIME(3) NULL,

    INDEX `audit_logs_user_id_index`(`user_id`),
    INDEX `audit_logs_entity_id_index`(`entity_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `admin_notifications` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `type` VARCHAR(255) NULL,
    `title` VARCHAR(255) NULL,
    `title_en` VARCHAR(255) NULL,
    `title_ar` VARCHAR(255) NULL,
    `message` TEXT NULL,
    `message_en` TEXT NULL,
    `message_ar` TEXT NULL,
    `entity_type` VARCHAR(255) NULL,
    `entity_id` BIGINT NULL,
    `user_id` BIGINT NULL,
    `event_id` BIGINT NULL,
    `is_read` BOOLEAN NOT NULL DEFAULT false,
    `created_at` DATETIME(3) NULL,
    `updated_at` DATETIME(3) NULL,

    INDEX `admin_notifications_user_id_index`(`user_id`),
    INDEX `admin_notifications_entity_id_index`(`entity_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `email_verification_codes` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `email` VARCHAR(255) NOT NULL,
    `code` VARCHAR(255) NOT NULL,
    `expires_at` DATE NOT NULL,
    `used_at` DATE NULL,
    `created_at` DATE NULL,
    `updated_at` DATE NULL,

    UNIQUE INDEX `email_verification_codes_email_unique`(`email`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `event_catalogs` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `name_en` VARCHAR(255) NULL,
    `name_ar` VARCHAR(255) NULL,
    `description_en` TEXT NULL,
    `description_ar` TEXT NULL,
    `image_url` VARCHAR(500) NULL,
    `is_active` BOOLEAN NOT NULL DEFAULT true,
    `sort_order` INTEGER NULL,
    `created_at` DATETIME(3) NULL,
    `updated_at` DATETIME(3) NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `jobs` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `queue` VARCHAR(255) NULL,
    `payload` TEXT NULL,
    `attempts` INTEGER NULL,
    `reserved_at` INTEGER NULL,
    `available_at` INTEGER NULL,
    `created_at` INTEGER NULL,

    INDEX `jobs_queue_index`(`queue`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `job_batches` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `name` VARCHAR(255) NOT NULL,
    `total_jobs` INTEGER NOT NULL,
    `pending_jobs` INTEGER NOT NULL,
    `failed_jobs` INTEGER NOT NULL,
    `failed_job_ids` TEXT NOT NULL,
    `options` TEXT NULL,
    `cancelled_at` INTEGER NULL,
    `created_at` INTEGER NOT NULL,
    `finished_at` INTEGER NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `cache` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `key` VARCHAR(255) NOT NULL,
    `value` TEXT NULL,
    `expiration` INTEGER NULL,

    UNIQUE INDEX `cache_key_key`(`key`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `cache_locks` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `key` VARCHAR(255) NOT NULL,
    `owner` VARCHAR(255) NOT NULL,
    `expiration` INTEGER NULL,

    UNIQUE INDEX `cache_locks_key_key`(`key`),
    INDEX `cache_locks_expiration_index`(`expiration`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `sessions` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `user_id` BIGINT NULL,
    `ip_address` VARCHAR(255) NULL,
    `user_agent` TEXT NULL,
    `payload` TEXT NULL,
    `last_activity` INTEGER NOT NULL,

    INDEX `sessions_user_id_index`(`user_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `password_reset_tokens` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `email` VARCHAR(255) NOT NULL,
    `token` VARCHAR(255) NOT NULL,
    `created_at` DATETIME(3) NULL,

    UNIQUE INDEX `password_reset_tokens_email_key`(`email`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `user_notifications` (
    `id` BIGINT NOT NULL AUTO_INCREMENT,
    `user_id` BIGINT NOT NULL,
    `type` VARCHAR(255) NOT NULL,
    `title` VARCHAR(255) NULL,
    `message` TEXT NULL,
    `data` TEXT NULL,
    `read_at` DATETIME(3) NULL,
    `created_at` DATETIME(3) NULL,
    `updated_at` DATETIME(3) NULL,

    INDEX `user_notifications_user_id_index`(`user_id`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `users` ADD CONSTRAINT `users_role_id_fkey` FOREIGN KEY (`role_id`) REFERENCES `roles`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `role_permissions` ADD CONSTRAINT `role_permissions_role_id_fkey` FOREIGN KEY (`role_id`) REFERENCES `roles`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `events` ADD CONSTRAINT `events_venue_id_fkey` FOREIGN KEY (`venue_id`) REFERENCES `venues`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `events` ADD CONSTRAINT `events_organizer_id_fkey` FOREIGN KEY (`organizer_id`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `event_specialty` ADD CONSTRAINT `event_specialty_event_id_fkey` FOREIGN KEY (`event_id`) REFERENCES `events`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `event_specialty` ADD CONSTRAINT `event_specialty_specialty_id_fkey` FOREIGN KEY (`specialty_id`) REFERENCES `specialties`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `event_staff_assignments` ADD CONSTRAINT `event_staff_assignments_event_id_fkey` FOREIGN KEY (`event_id`) REFERENCES `events`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `event_staff_assignments` ADD CONSTRAINT `event_staff_assignments_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ticket_types` ADD CONSTRAINT `ticket_types_event_id_fkey` FOREIGN KEY (`event_id`) REFERENCES `events`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ticket_price_periods` ADD CONSTRAINT `ticket_price_periods_ticket_type_id_fkey` FOREIGN KEY (`ticket_type_id`) REFERENCES `ticket_types`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `registrations` ADD CONSTRAINT `registrations_event_id_fkey` FOREIGN KEY (`event_id`) REFERENCES `events`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `registrations` ADD CONSTRAINT `registrations_doctor_id_fkey` FOREIGN KEY (`doctor_id`) REFERENCES `doctors`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `registrations` ADD CONSTRAINT `registrations_ticket_type_id_fkey` FOREIGN KEY (`ticket_type_id`) REFERENCES `ticket_types`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `registrations` ADD CONSTRAINT `registrations_order_id_fkey` FOREIGN KEY (`order_id`) REFERENCES `orders`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `registrations` ADD CONSTRAINT `registrations_selected_price_period_id_fkey` FOREIGN KEY (`selected_price_period_id`) REFERENCES `ticket_price_periods`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `registrations` ADD CONSTRAINT `registrations_created_by_user_id_fkey` FOREIGN KEY (`created_by_user_id`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `registrations` ADD CONSTRAINT `registrations_payment_reviewed_by_user_id_fkey` FOREIGN KEY (`payment_reviewed_by_user_id`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `orders` ADD CONSTRAINT `orders_customer_id_fkey` FOREIGN KEY (`customer_id`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `orders` ADD CONSTRAINT `orders_event_id_fkey` FOREIGN KEY (`event_id`) REFERENCES `events`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `attendees` ADD CONSTRAINT `attendees_event_id_fkey` FOREIGN KEY (`event_id`) REFERENCES `events`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `attendees` ADD CONSTRAINT `attendees_registration_id_fkey` FOREIGN KEY (`registration_id`) REFERENCES `registrations`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `attendees` ADD CONSTRAINT `attendees_ticket_type_id_fkey` FOREIGN KEY (`ticket_type_id`) REFERENCES `ticket_types`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `attendees` ADD CONSTRAINT `attendees_order_id_fkey` FOREIGN KEY (`order_id`) REFERENCES `orders`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `attendee_daily_checkins` ADD CONSTRAINT `attendee_daily_checkins_attendee_id_fkey` FOREIGN KEY (`attendee_id`) REFERENCES `attendees`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `attendee_daily_checkins` ADD CONSTRAINT `attendee_daily_checkins_event_id_fkey` FOREIGN KEY (`event_id`) REFERENCES `events`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `generated_tickets` ADD CONSTRAINT `generated_tickets_registration_id_fkey` FOREIGN KEY (`registration_id`) REFERENCES `registrations`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `generated_tickets` ADD CONSTRAINT `generated_tickets_attendee_id_fkey` FOREIGN KEY (`attendee_id`) REFERENCES `attendees`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `doctors` ADD CONSTRAINT `doctors_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `doctors` ADD CONSTRAINT `doctors_specialty_id_fkey` FOREIGN KEY (`specialty_id`) REFERENCES `specialties`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `certificate_templates` ADD CONSTRAINT `certificate_templates_event_id_fkey` FOREIGN KEY (`event_id`) REFERENCES `events`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `certificates` ADD CONSTRAINT `certificates_attendee_id_fkey` FOREIGN KEY (`attendee_id`) REFERENCES `attendees`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `certificates` ADD CONSTRAINT `certificates_event_id_fkey` FOREIGN KEY (`event_id`) REFERENCES `events`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `certificates` ADD CONSTRAINT `certificates_template_id_fkey` FOREIGN KEY (`template_id`) REFERENCES `certificate_templates`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `event_card_templates` ADD CONSTRAINT `event_card_templates_event_id_fkey` FOREIGN KEY (`event_id`) REFERENCES `events`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `event_card_templates` ADD CONSTRAINT `event_card_templates_created_by_user_id_fkey` FOREIGN KEY (`created_by_user_id`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `event_card_templates` ADD CONSTRAINT `event_card_templates_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `event_cards` ADD CONSTRAINT `event_cards_event_id_fkey` FOREIGN KEY (`event_id`) REFERENCES `events`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `event_cards` ADD CONSTRAINT `event_cards_attendee_id_fkey` FOREIGN KEY (`attendee_id`) REFERENCES `attendees`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `event_cards` ADD CONSTRAINT `event_cards_template_id_fkey` FOREIGN KEY (`template_id`) REFERENCES `event_card_templates`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `public_checkout_sessions` ADD CONSTRAINT `public_checkout_sessions_event_id_fkey` FOREIGN KEY (`event_id`) REFERENCES `events`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `public_checkout_sessions` ADD CONSTRAINT `public_checkout_sessions_registration_id_fkey` FOREIGN KEY (`registration_id`) REFERENCES `registrations`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `public_checkout_sessions` ADD CONSTRAINT `public_checkout_sessions_ticket_type_id_fkey` FOREIGN KEY (`ticket_type_id`) REFERENCES `ticket_types`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `reviews` ADD CONSTRAINT `reviews_event_id_fkey` FOREIGN KEY (`event_id`) REFERENCES `events`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `reviews` ADD CONSTRAINT `reviews_attendee_id_fkey` FOREIGN KEY (`attendee_id`) REFERENCES `attendees`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `reviews` ADD CONSTRAINT `reviews_customer_id_fkey` FOREIGN KEY (`customer_id`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `contact_inquiries` ADD CONSTRAINT `contact_inquiries_userId_fkey` FOREIGN KEY (`userId`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `kiosk_search_logs` ADD CONSTRAINT `kiosk_search_logs_event_id_fkey` FOREIGN KEY (`event_id`) REFERENCES `events`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `kiosk_search_logs` ADD CONSTRAINT `kiosk_search_logs_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `audit_logs` ADD CONSTRAINT `audit_logs_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `admin_notifications` ADD CONSTRAINT `admin_notifications_user_id_fkey` FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `admin_notifications` ADD CONSTRAINT `admin_notifications_event_id_fkey` FOREIGN KEY (`event_id`) REFERENCES `events`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;
