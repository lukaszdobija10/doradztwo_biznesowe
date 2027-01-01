-- Planer: jedna karta (dzień, tydzień, miesiąc, kwartał, rok, profil) to jeden wiersz.
CREATE TABLE IF NOT EXISTS `KartaPlanera` (
    `wlascicielId` VARCHAR(191) NOT NULL,
    `klucz` VARCHAR(20) NOT NULL,
    `rok` INTEGER NOT NULL,
    `rev` INTEGER NOT NULL DEFAULT 1,
    `dane` MEDIUMTEXT NOT NULL,
    `zmieniona` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `KartaPlanera_wlascicielId_rok_idx`(`wlascicielId`, `rok`),
    PRIMARY KEY (`wlascicielId`, `klucz`),
    CONSTRAINT `KartaPlanera_wlascicielId_fkey` FOREIGN KEY (`wlascicielId`) REFERENCES `Uzytkownik`(`id`) ON DELETE CASCADE ON UPDATE CASCADE
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
