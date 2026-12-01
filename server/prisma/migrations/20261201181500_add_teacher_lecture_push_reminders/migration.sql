-- CreateTable
CREATE TABLE IF NOT EXISTS `teacher_push_subscriptions` (
    `id` VARCHAR(191) NOT NULL,
    `madrasaId` VARCHAR(191) NOT NULL,
    `ustadhId` VARCHAR(191) NOT NULL,
    `userId` VARCHAR(191) NOT NULL,
    `endpoint` TEXT NOT NULL,
    `endpointHash` VARCHAR(64) NOT NULL,
    `p256dh` VARCHAR(255) NOT NULL,
    `auth` VARCHAR(255) NOT NULL,
    `userAgent` VARCHAR(512) NULL,
    `isActive` BOOLEAN NOT NULL DEFAULT true,
    `lastUsedAt` DATETIME(3) NULL,
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `teacher_push_subscriptions_madrasaId_ustadhId_isActive_idx`(`madrasaId`, `ustadhId`, `isActive`),
    INDEX `teacher_push_subscriptions_madrasaId_userId_isActive_idx`(`madrasaId`, `userId`, `isActive`),
    UNIQUE INDEX `teacher_push_subscriptions_madrasaId_ustadhId_endpointHash_key`(`madrasaId`, `ustadhId`, `endpointHash`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE IF NOT EXISTS `lecture_reminder_logs` (
    `id` VARCHAR(191) NOT NULL,
    `madrasaId` VARCHAR(191) NOT NULL,
    `ustadhId` VARCHAR(191) NOT NULL,
    `scheduleId` VARCHAR(191) NOT NULL,
    `reminderDate` VARCHAR(10) NOT NULL,
    `startMinutes` INTEGER NOT NULL,
    `deliveredCount` INTEGER NOT NULL DEFAULT 0,
    `failedCount` INTEGER NOT NULL DEFAULT 0,
    `status` VARCHAR(32) NOT NULL DEFAULT 'SENT',
    `errorSummary` TEXT NULL,
    `sentAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `createdAt` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `updatedAt` DATETIME(3) NOT NULL,

    INDEX `lecture_reminder_logs_madrasaId_reminderDate_idx`(`madrasaId`, `reminderDate`),
    INDEX `lecture_reminder_logs_madrasaId_ustadhId_reminderDate_idx`(`madrasaId`, `ustadhId`, `reminderDate`),
    UNIQUE INDEX `lecture_reminder_logs_madrasaId_scheduleId_reminderDate_key`(`madrasaId`, `scheduleId`, `reminderDate`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `teacher_push_subscriptions` ADD CONSTRAINT `teacher_push_subscriptions_madrasaId_fkey` FOREIGN KEY (`madrasaId`) REFERENCES `madrasas`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `teacher_push_subscriptions` ADD CONSTRAINT `teacher_push_subscriptions_ustadhId_madrasaId_fkey` FOREIGN KEY (`ustadhId`, `madrasaId`) REFERENCES `ustadhs`(`id`, `madrasaId`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `teacher_push_subscriptions` ADD CONSTRAINT `teacher_push_subscriptions_userId_madrasaId_fkey` FOREIGN KEY (`userId`, `madrasaId`) REFERENCES `users`(`id`, `madrasaId`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `lecture_reminder_logs` ADD CONSTRAINT `lecture_reminder_logs_madrasaId_fkey` FOREIGN KEY (`madrasaId`) REFERENCES `madrasas`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `lecture_reminder_logs` ADD CONSTRAINT `lecture_reminder_logs_ustadhId_madrasaId_fkey` FOREIGN KEY (`ustadhId`, `madrasaId`) REFERENCES `ustadhs`(`id`, `madrasaId`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `lecture_reminder_logs` ADD CONSTRAINT `lecture_reminder_logs_scheduleId_ustadhId_madrasaId_fkey` FOREIGN KEY (`scheduleId`, `ustadhId`, `madrasaId`) REFERENCES `ustadh_schedules`(`id`, `ustadhId`, `madrasaId`) ON DELETE CASCADE ON UPDATE CASCADE;
