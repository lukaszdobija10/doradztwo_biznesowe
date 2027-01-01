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
5. Wejdź na `/panel`, zaloguj się, dodaj zadanie. Wyślij zapytanie z formularza
   i sprawdź, czy jest w Zamówieniach i na skrzynce.

Znaki specjalne w haśle bazy zapisz kodem, np. `@` jako `%40`, `#` jako `%23`.

## Włączenie zakupów

Koszyk sam pokazuje te sposoby, które są skonfigurowane. Zapytanie działa zawsze.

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
- [ ] Jedna próba w trybie testowym Stripe, potem klucze produkcyjne.

E-booki wysyłasz ręcznie po opłaceniu, a potem oznaczasz zamówienie jako
zrealizowane.

## Wyłączenie starego panelu (lukaszdb.online)

Dopiero gdy nowy panel działa. Stary stoi na VPS `crm.lddb.pl`, **razem z CRM
i TIP4ME**, więc usuwa się tylko usługę `lukaszdobija.service`, jej konfigurację
nginx, katalog `/opt/lukaszdobija` i bazę `panel`, a nie serwer.

## Kopia danych

Zamówienia i panel są w bazie MySQL. Sprawdź w hPanelu, czy kopie zapasowe
obejmują bazy danych.
