-- Pliki e-booków i data ich wysłania. ALTER jest na końcu: gdyby migracja
-- przerwała się wcześniej, można ją bezpiecznie uruchomić jeszcze raz.
CREATE TABLE IF NOT EXISTS `Plik` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `slug` VARCHAR(100) NOT NULL,
    `nazwa` VARCHAR(200) NOT NULL,
    `rozmiar` INTEGER NOT NULL,
    `gotowy` BOOLEAN NOT NULL DEFAULT false,
    `utworzony` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `Plik_slug_gotowy_idx`(`slug`, `gotowy`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `CzescPliku` (
    `plikId` INTEGER NOT NULL,
    `nr` INTEGER NOT NULL,
    `dane` MEDIUMBLOB NOT NULL,

    PRIMARY KEY (`plikId`, `nr`),
    CONSTRAINT `CzescPliku_plikId_fkey` FOREIGN KEY (`plikId`) REFERENCES `Plik`(`id`) ON DELETE CASCADE ON UPDATE CASCADE
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

ALTER TABLE `Zamowienie` ADD COLUMN `wyslaneO` DATETIME(3) NULL;
