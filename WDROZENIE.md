# Wdrożenie na Hostingerze

Strona i panel działają jako jedna aplikacja Node.js na lukaszdobija.pl. Każde
wypchnięcie gałęzi `nowy-uklad` publikuje ją od razu.

## Włączenie panelu

Kolejność jest ważna. Dopóki `PANEL_URL` jest ustawione, `/panel` prowadzi na
stary serwer, a strona działa jak dotychczas.

1. **Baza.** hPanel → lukaszdobija.pl → Bazy danych → utwórz bazę MySQL
   i użytkownika. Hasło zapisz w menedżerze haseł. Tabel nie zakładasz, aplikacja
   robi to sama.
2. **Google.** Google Cloud Console → APIs & Services → Credentials → klient
   OAuth panelu → Authorized redirect URIs → dodaj
   `https://lukaszdobija.pl/api/auth/callback/google`.
3. **Zmienne środowiskowe** w hPanelu:

   | Nazwa | Wartość |
   | --- | --- |
   | `DATABASE_URL` | `mysql://uzytkownik:haslo@127.0.0.1:3306/baza` |
   | `AUTH_SECRET` | wynik `openssl rand -base64 32` |
   | `AUTH_URL` | `https://lukaszdobija.pl` |
   | `AUTH_GOOGLE_ID`, `AUTH_GOOGLE_SECRET` | z Google Cloud |
   | `PANEL_EMAILS` | adres Google, który ma mieć dostęp |
   | `PANEL_URL` | **usuń** |

4. „Zastosuj zmiany” i poczekaj na koniec budowania.
5. Wejdź na `/panel`, zaloguj się. Wyślij zapytanie z formularza
   i sprawdź, czy jest w panelu i na skrzynce.

Znaki specjalne w haśle bazy zapisz kodem, np. `@` jako `%40`, `#` jako `%23`.

## Włączenie zakupów

Koszyk sam pokazuje te sposoby, które są skonfigurowane. Zapytanie działa zawsze.
Przelew i płatność online są tylko dla e-booków, usługi idą przez zapytanie.

| Sposób | Potrzebne zmienne |
| --- | --- |
| Przelew | `REGULAMIN_URL`, `PRZELEW_KONTO`, opcjonalnie `PRZELEW_ODBIORCA` |
| Online | `REGULAMIN_URL`, `STRIPE_SECRET_KEY`, `STRIPE_WEBHOOK_SECRET` |

- [ ] Regulamin i polityka prywatności sprawdzone przez prawnika i opublikowane.
      Prawnik ocenia też treść zgody na dostarczenie e-booka przed upływem 14 dni
      (`src/components/FormularzZamowienia.tsx`).
- [ ] W Stripe: webhook `https://lukaszdobija.pl/api/stripe/webhook`, zdarzenia
      `checkout.session.completed` i `checkout.session.async_payment_succeeded`.
- [ ] W Stripe włączone metody płatności: karta, BLIK.
- [ ] Jedna próba w trybie testowym Stripe, potem klucze produkcyjne. Z kluczem
      testowym płatność online widzi tylko właściciel zalogowany do panelu,
      `REGULAMIN_URL` nie jest wtedy potrzebny. Próbne zamówienie usuwa się w panelu.
      Webhook produkcyjny ma osobny sekret.

### Wysyłka e-booków

PDF wgrywasz w panelu: Produkty → e-book → „Plik dla klienta” (do 50 MB). Po
opłaceniu klient dostaje e-mail z plikiem i odnośnikiem do pobrania, a zamówienie
z samymi e-bookami samo przechodzi na „zrealizowane”. Pliki powyżej 15 MB idą tylko
jako odnośnik. Gdy poczta nie zadziała, Stripe ponawia powiadomienie, a z nim
wysyłkę. Przy przelewie wysyłkę uruchamia „Potwierdź wpłatę” w zamówieniu.

Faktur sklep nie wystawia. Dane do faktury są w zamówieniu i w e-mailu do Ciebie.

## Kopia danych

Zamówienia i panel są w bazie MySQL. Sprawdź w hPanelu, czy kopie zapasowe
obejmują bazy danych. W bazie są też pliki e-booków.

Planer ma też własną kopię: Fundament → „Pobierz kopię” zapisuje wszystkie lata do
jednego pliku JSON, „Wczytaj kopię” go przywraca.
