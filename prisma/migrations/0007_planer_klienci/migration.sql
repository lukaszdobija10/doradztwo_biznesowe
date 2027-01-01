-- Logowanie klientów planera: link z e-maila (LINK) i zalogowana przeglądarka (SESJA).
-- W bazie jest tylko skrót klucza, więc z jej kopii nie da się nikogo zalogować.
CREATE TABLE IF NOT EXISTS `KluczKlienta` (
    `skrot` CHAR(64) NOT NULL,
    `uzytkownikId` VARCHAR(191) NOT NULL,
    `rodzaj` ENUM('LINK', 'SESJA') NOT NULL,
    `wygasa` DATETIME(3) NOT NULL,
    `utworzony` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `KluczKlienta_uzytkownikId_rodzaj_utworzony_idx`(`uzytkownikId`, `rodzaj`, `utworzony`),
    INDEX `KluczKlienta_wygasa_idx`(`wygasa`),
    PRIMARY KEY (`skrot`),
    CONSTRAINT `KluczKlienta_uzytkownikId_fkey` FOREIGN KEY (`uzytkownikId`) REFERENCES `Uzytkownik`(`id`) ON DELETE CASCADE ON UPDATE CASCADE
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Planer jako produkt, ukryty i bez ceny: jedno i drugie ustawia właściciel w panelu.
-- Adres (slug) musi zostać taki sam: po nim sklep rozpoznaje zakup planera (src/lib/planer.ts).
INSERT IGNORE INTO `Produkt` (`slug`, `nazwa`, `kategoria`, `etykieta`, `opis`, `nettoGr`, `vat`, `cenaTekst`, `akcja`, `przyciskTekst`, `przyciskAdres`, `cechy`, `strona`, `widoczny`, `kolejnosc`) VALUES
('planer', 'Planer online', 'planer', 'Planer online', 'Od misji roku do planu dnia w jednym miejscu. Priorytety, nawyki i podsumowania, które prowadzą do wniosków.', NULL, 23, NULL, 'koszyk', NULL, NULL, '[["Widoki","Dzień, tydzień, miesiąc, kwartał, rok"],["Dostęp","Bez daty końca"],["Forma","Online, logowanie linkiem z e-maila"],["Płatność","Jednorazowa"]]', '{"wstep":"Planer łączy kierunek roku z tym, co robisz dzisiaj. Zapisujesz misję, wybierasz priorytety kwartału, a planer pokazuje je przy każdym dniu i tygodniu.","dlaKogo":["Dla menedżerów, którzy chcą mieć czas na priorytety, a nie tylko na sprawy bieżące","Dla właścicieli firm, którzy sami układają swój tydzień","Dla osób, które chcą łączyć cele zawodowe z życiem osobistym","Dla Ciebie, jeśli plany z początku roku giną w codziennych zadaniach"],"lista":{"tytul":"Co dostajesz","punkty":["Widok dnia, tygodnia, miesiąca, kwartału i roku, połączone ze sobą","Plan godzinowy i bilans czasu według kategorii","Nawyki z historią i regularnością","Podsumowania z pytaniami do refleksji osobistej, zawodowej i przywódczej","Wnioski ze wszystkich podsumowań w jednym miejscu, z wyszukiwaniem","Polskie święta i dni wolne w kalendarzu","Podsumowanie roku w PDF i kopia danych do pobrania"]},"program":{"tytul":"Jak to działa","wstep":"Planer otwiera się w przeglądarce, w telefonie i na komputerze. Niczego nie instalujesz.","moduly":[{"pytanie":"Jak dostanę planer po zakupie?","odpowiedz":"Gdy wpłynie płatność, wysyłam e-mail z przyciskiem, który otwiera Twój planer."},{"pytanie":"Jak się loguję?","odpowiedz":"Podajesz adres e-mail z zamówienia i dostajesz link do logowania. Nie zakładasz hasła."},{"pytanie":"Czy mogę korzystać na kilku urządzeniach?","odpowiedz":"Tak. Logujesz się na każdym z nich tym samym adresem, a wpisy są wspólne."},{"pytanie":"Jak długo mam dostęp?","odpowiedz":"Płacisz raz, bez daty końca. W planerze wybierasz kolejny rok i planujesz dalej."},{"pytanie":"Czy mogę zabrać albo usunąć swoje dane?","odpowiedz":"Tak. W planerze pobierzesz kopię wszystkich wpisów, a na stronie konta usuniesz je w całości."}]},"cta":{"tytul":"Masz pytanie przed zakupem?","przycisk":"Napisz do mnie"}}', false, 110);
