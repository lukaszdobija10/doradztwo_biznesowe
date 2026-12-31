# Wdrożenie na Hostingerze

Strona publiczna działa na Hostingerze bez bazy danych. Prywatny panel zostaje na
lukaszdb.online, bo używa PostgreSQL, a tego hosting stron Hostingera nie oferuje
(jest tylko na VPS).

## Zanim zaczniesz

- [ ] Ustaw repozytorium `doradztwo_biznesowe` na prywatne: GitHub → Settings → General → Danger Zone → Change visibility. Dziś jest publiczne.
- [ ] Sprawdź w hPanelu, czy plan ma wolne miejsce na kolejną aplikację Node.js. Jedną zajmuje Doberman Club.
- [ ] Nie łącz gałęzi `nowy-uklad` z `main`. Z `main` aktualizuje się serwer lukaszdb.online.

## 1. Wersja testowa

W hPanelu: Websites → Add Website → Node.js, potem import z GitHuba.

| Pole | Wartość |
| --- | --- |
| Domena | tymczasowa, **nie** lukaszdobija.pl |
| Repozytorium / gałąź | `doradztwo_biznesowe` / `nowy-uklad` |
| Framework | Next.js |
| Node.js | 24 (najmniej 22.12) |
| Instalacja | `npm ci` |
| Budowanie | `npm run build` |
| Start | `npm start` |

Zmienne środowiskowe ustaw przed pierwszym budowaniem:

| Nazwa | Wartość |
| --- | --- |
| `PANEL_URL` | `https://lukaszdb.online` |
| `SITE_URL` | puste (wersja testowa nie trafi do Google) |
| `SMTP_HOST` | `smtp.hostinger.com` |
| `SMTP_PORT` | `465` |
| `SMTP_USER` | adres skrzynki, z której wychodzą wiadomości |
| `SMTP_PASS` | hasło tej skrzynki, wpisujesz je sam |
| `KONTAKT_EMAIL` | puste = kontakt@lukaszdobija.pl |

`DATABASE_URL` i `AUTH_*` nie są potrzebne.

## 2. Sprawdzenie wersji testowej

- [ ] Wszystkie strony otwierają się na komputerze i telefonie.
- [ ] Wiadomość z formularza dochodzi na skrzynkę, a „Odpowiedz” kieruje do klienta.
- [ ] Zapytanie z koszyka ma właściwe produkty i ceny.
- [ ] `/panel` przenosi na lukaszdb.online.

## 3. Przed podmianą domeny

- [ ] Regulamin i polityka prywatności sprawdzone przez prawnika i dodane do stopki.
- [ ] Adres firmy w dokumentach, stawka VAT na e-booki potwierdzona.
- [ ] Zapisane teksty i zdjęcia z obecnej strony, zrzuty ekranu i ustawienia kreatora.
- [ ] Spisane rekordy DNS domeny, zwłaszcza MX (`mx1.hostinger.com`, `mx2.hostinger.com`). Od nich zależy poczta kontakt@lukaszdobija.pl.
- [ ] Potwierdzone z pomocą Hostingera, jak przenieść domenę z kreatora na aplikację Node.js bez utraty starej strony i poczty.

## 4. Podmiana domeny

Dopiero po decyzji właściciela.

1. Podłącz lukaszdobija.pl do aplikacji Node.js zgodnie z odpowiedzią Hostingera. Nie usuwaj strony w kreatorze.
2. Ustaw `SITE_URL=https://lukaszdobija.pl` i zbuduj aplikację ponownie. Bez tego Google pominie stronę.
3. Sprawdź https, formularz, pocztę przychodzącą i `/robots.txt`.
4. Powrót: podłącz domenę z powrotem do strony w kreatorze.
