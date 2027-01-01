-- Safe ALTER TABLE migration: add missing security columns and adjust to match Prisma schema

-- Add missing columns that init migration didn't create
ALTER TABLE `sessions` ADD COLUMN `token_hash` VARCHAR(64) NULL;
ALTER TABLE `sessions` ADD COLUMN `expires_at` DATETIME(3) NULL;
ALTER TABLE `sessions` ADD COLUMN `revoked_at` DATETIME(3) NULL;

-- Drop sensitive payload column (not in Prisma schema)
ALTER TABLE `sessions` DROP COLUMN `payload`;

-- Add unique constraint on token_hash with Prisma default name
ALTER TABLE `sessions` ADD UNIQUE INDEX `sessions_token_hash_key` (`token_hash`);

-- Drop existing FK if exists (works on both original DB and fresh init)
ALTER TABLE `sessions` DROP FOREIGN KEY IF EXISTS `sessions_user_id_fkey`;

-- Make user_id NOT NULL (init has it NULL)
ALTER TABLE `sessions` MODIFY `user_id` BIGINT NOT NULL;

-- Add FK with ON DELETE RESTRICT ON UPDATE CASCADE (Prisma default for required relation)
ALTER TABLE `sessions` ADD CONSTRAINT `sessions_user_id_fkey` 
  FOREIGN KEY (`user_id`) REFERENCES `users`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- Make token_hash NOT NULL
ALTER TABLE `sessions` MODIFY `token_hash` VARCHAR(64) NOT NULL;

-- Make expires_at NOT NULL (no default, per schema)
ALTER TABLE `sessions` MODIFY `expires_at` DATETIME(3) NOT NULL;

-- Ensure last_activity default matches schema (0)
ALTER TABLE `sessions` MODIFY `last_activity` INT NOT NULL DEFAULT 0;
