-- CreateTable
CREATE TABLE `Uzytkownik` (
    `id` VARCHAR(191) NOT NULL,
    `email` VARCHAR(191) NOT NULL,
    `imie` VARCHAR(191) NULL,
    `obrazek` VARCHAR(1000) NULL,
    `utworzony` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `ostatnieLogowanie` DATETIME(3) NULL,

    UNIQUE INDEX `Uzytkownik_email_key`(`email`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Notatka` (
    `id` VARCHAR(191) NOT NULL,
    `tytul` VARCHAR(200) NOT NULL,
    `tresc` MEDIUMTEXT NOT NULL,
    `przypieta` BOOLEAN NOT NULL DEFAULT false,
    `utworzona` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `zmieniona` DATETIME(3) NOT NULL,
    `wlascicielId` VARCHAR(191) NOT NULL,

    INDEX `Notatka_wlascicielId_przypieta_zmieniona_idx`(`wlascicielId`, `przypieta`, `zmieniona`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Zadanie` (
    `id` VARCHAR(191) NOT NULL,
    `tresc` VARCHAR(500) NOT NULL,
    `priorytet` ENUM('NISKI', 'NORMALNY', 'WYSOKI') NOT NULL DEFAULT 'NORMALNY',
    `termin` DATE NULL,
    `zrobioneO` DATETIME(3) NULL,
    `utworzone` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `celId` VARCHAR(191) NULL,
    `wlascicielId` VARCHAR(191) NOT NULL,

    INDEX `Zadanie_wlascicielId_zrobioneO_termin_idx`(`wlascicielId`, `zrobioneO`, `termin`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Aplikacja` (
    `id` VARCHAR(191) NOT NULL,
    `nazwa` VARCHAR(191) NOT NULL,
    `opis` VARCHAR(300) NULL,
    `adres` VARCHAR(1000) NOT NULL,
    `ikona` VARCHAR(191) NULL,
    `kolejnosc` INTEGER NOT NULL DEFAULT 0,
    `wlascicielId` VARCHAR(191) NOT NULL,

    INDEX `Aplikacja_wlascicielId_kolejnosc_idx`(`wlascicielId`, `kolejnosc`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Zamowienie` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `token` VARCHAR(191) NOT NULL,
    `rodzaj` ENUM('ZAPYTANIE', 'PRZELEW', 'ONLINE') NOT NULL,
    `status` ENUM('NOWE', 'OCZEKUJE', 'OPLACONE', 'ZREALIZOWANE', 'ANULOWANE') NOT NULL,
    `imie` VARCHAR(100) NOT NULL,
    `email` VARCHAR(200) NOT NULL,
    `wiadomosc` TEXT NULL,
    `firma` VARCHAR(200) NULL,
    `nip` VARCHAR(20) NULL,
    `adresFirmy` VARCHAR(300) NULL,
    `nettoGr` INTEGER NOT NULL DEFAULT 0,
    `bruttoGr` INTEGER NOT NULL DEFAULT 0,
    `regulaminO` DATETIME(3) NULL,
    `cyfroweO` DATETIME(3) NULL,
    `stripeSesja` VARCHAR(191) NULL,
    `stripePlatnosc` VARCHAR(191) NULL,
    `oplaconeO` DATETIME(3) NULL,
    `zrealizowaneO` DATETIME(3) NULL,
    `notatka` TEXT NULL,
    `utworzone` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `Zamowienie_token_key`(`token`),
    UNIQUE INDEX `Zamowienie_stripeSesja_key`(`stripeSesja`),
    INDEX `Zamowienie_status_utworzone_idx`(`status`, `utworzone`),
    INDEX `Zamowienie_email_utworzone_idx`(`email`, `utworzone`),
    INDEX `Zamowienie_oplaconeO_idx`(`oplaconeO`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `PozycjaZamowienia` (
    `id` INTEGER NOT NULL AUTO_INCREMENT,
    `slug` VARCHAR(100) NOT NULL,
    `nazwa` VARCHAR(200) NOT NULL,
    `nettoGr` INTEGER NOT NULL,
    `bruttoGr` INTEGER NOT NULL,
    `zamowienieId` INTEGER NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Cel` (
    `id` VARCHAR(191) NOT NULL,
    `tytul` VARCHAR(200) NOT NULL,
    `opis` TEXT NULL,
    `termin` DATE NULL,
    `osiagnietyO` DATETIME(3) NULL,
    `utworzony` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `wlascicielId` VARCHAR(191) NOT NULL,

    INDEX `Cel_wlascicielId_osiagnietyO_termin_idx`(`wlascicielId`, `osiagnietyO`, `termin`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Wpis` (
    `id` VARCHAR(191) NOT NULL,
    `typ` ENUM('PRZYCHOD', 'WYDATEK') NOT NULL,
    `kwotaGr` INTEGER NOT NULL,
    `kategoria` VARCHAR(60) NOT NULL,
    `opis` VARCHAR(200) NULL,
    `data` DATE NOT NULL,
    `stalaId` VARCHAR(191) NULL,
    `miesiac` VARCHAR(7) NULL,
    `wlascicielId` VARCHAR(191) NOT NULL,

    INDEX `Wpis_wlascicielId_data_idx`(`wlascicielId`, `data`),
    UNIQUE INDEX `Wpis_stalaId_miesiac_key`(`stalaId`, `miesiac`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `StalaOplata` (
    `id` VARCHAR(191) NOT NULL,
    `nazwa` VARCHAR(100) NOT NULL,
    `kwotaGr` INTEGER NOT NULL,
    `kategoria` VARCHAR(60) NOT NULL,
    `dzien` INTEGER NOT NULL,
    `wlascicielId` VARCHAR(191) NOT NULL,

    INDEX `StalaOplata_wlascicielId_dzien_idx`(`wlascicielId`, `dzien`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Nawyk` (
    `id` VARCHAR(191) NOT NULL,
    `nazwa` VARCHAR(100) NOT NULL,
    `utworzony` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `wlascicielId` VARCHAR(191) NOT NULL,

    INDEX `Nawyk_wlascicielId_utworzony_idx`(`wlascicielId`, `utworzony`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `DzienNawyku` (
    `nawykId` VARCHAR(191) NOT NULL,
    `data` DATE NOT NULL,

    PRIMARY KEY (`nawykId`, `data`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Pomiar` (
    `id` VARCHAR(191) NOT NULL,
    `rodzaj` VARCHAR(60) NOT NULL,
    `wartosc` DECIMAL(10, 2) NOT NULL,
    `jednostka` VARCHAR(20) NOT NULL,
    `data` DATE NOT NULL,
    `utworzony` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `wlascicielId` VARCHAR(191) NOT NULL,

    INDEX `Pomiar_wlascicielId_rodzaj_data_idx`(`wlascicielId`, `rodzaj`, `data`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Trening` (
    `id` VARCHAR(191) NOT NULL,
    `rodzaj` VARCHAR(60) NOT NULL,
    `minuty` INTEGER NOT NULL,
    `notatka` VARCHAR(300) NULL,
    `data` DATE NOT NULL,
    `wlascicielId` VARCHAR(191) NOT NULL,

    INDEX `Trening_wlascicielId_data_idx`(`wlascicielId`, `data`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `WaznaData` (
    `id` VARCHAR(191) NOT NULL,
    `nazwa` VARCHAR(200) NOT NULL,
    `rodzaj` ENUM('URODZINY', 'OPLATA', 'DOKUMENT', 'INNE') NOT NULL,
    `data` DATE NOT NULL,
    `coRok` BOOLEAN NOT NULL DEFAULT false,
    `wlascicielId` VARCHAR(191) NOT NULL,

    INDEX `WaznaData_wlascicielId_data_idx`(`wlascicielId`, `data`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `PozycjaDomowa` (
    `id` VARCHAR(191) NOT NULL,
    `lista` VARCHAR(60) NOT NULL,
    `tresc` VARCHAR(200) NOT NULL,
    `zrobioneO` DATETIME(3) NULL,
    `utworzona` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `wlascicielId` VARCHAR(191) NOT NULL,

    INDEX `PozycjaDomowa_wlascicielId_lista_idx`(`wlascicielId`, `lista`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `Notatka` ADD CONSTRAINT `Notatka_wlascicielId_fkey` FOREIGN KEY (`wlascicielId`) REFERENCES `Uzytkownik`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Zadanie` ADD CONSTRAINT `Zadanie_celId_fkey` FOREIGN KEY (`celId`) REFERENCES `Cel`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Zadanie` ADD CONSTRAINT `Zadanie_wlascicielId_fkey` FOREIGN KEY (`wlascicielId`) REFERENCES `Uzytkownik`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Aplikacja` ADD CONSTRAINT `Aplikacja_wlascicielId_fkey` FOREIGN KEY (`wlascicielId`) REFERENCES `Uzytkownik`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `PozycjaZamowienia` ADD CONSTRAINT `PozycjaZamowienia_zamowienieId_fkey` FOREIGN KEY (`zamowienieId`) REFERENCES `Zamowienie`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Cel` ADD CONSTRAINT `Cel_wlascicielId_fkey` FOREIGN KEY (`wlascicielId`) REFERENCES `Uzytkownik`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Wpis` ADD CONSTRAINT `Wpis_stalaId_fkey` FOREIGN KEY (`stalaId`) REFERENCES `StalaOplata`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Wpis` ADD CONSTRAINT `Wpis_wlascicielId_fkey` FOREIGN KEY (`wlascicielId`) REFERENCES `Uzytkownik`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `StalaOplata` ADD CONSTRAINT `StalaOplata_wlascicielId_fkey` FOREIGN KEY (`wlascicielId`) REFERENCES `Uzytkownik`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Nawyk` ADD CONSTRAINT `Nawyk_wlascicielId_fkey` FOREIGN KEY (`wlascicielId`) REFERENCES `Uzytkownik`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `DzienNawyku` ADD CONSTRAINT `DzienNawyku_nawykId_fkey` FOREIGN KEY (`nawykId`) REFERENCES `Nawyk`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Pomiar` ADD CONSTRAINT `Pomiar_wlascicielId_fkey` FOREIGN KEY (`wlascicielId`) REFERENCES `Uzytkownik`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Trening` ADD CONSTRAINT `Trening_wlascicielId_fkey` FOREIGN KEY (`wlascicielId`) REFERENCES `Uzytkownik`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `WaznaData` ADD CONSTRAINT `WaznaData_wlascicielId_fkey` FOREIGN KEY (`wlascicielId`) REFERENCES `Uzytkownik`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `PozycjaDomowa` ADD CONSTRAINT `PozycjaDomowa_wlascicielId_fkey` FOREIGN KEY (`wlascicielId`) REFERENCES `Uzytkownik`(`id`) ON DELETE CASCADE ON UPDATE CASCADE;

