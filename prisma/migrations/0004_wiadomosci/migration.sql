-- Własna treść maili do klientów. Brak wiersza oznacza treść domyślną z kodu.
CREATE TABLE IF NOT EXISTS `Wiadomosc` (
    `klucz` VARCHAR(50) NOT NULL,
    `temat` VARCHAR(200) NOT NULL,
    `wstep` TEXT NOT NULL,
    `zakonczenie` TEXT NOT NULL,
    `zmieniona` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    PRIMARY KEY (`klucz`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
