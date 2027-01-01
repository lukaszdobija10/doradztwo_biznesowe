# lukaszdobija.pl

Strona wizytówkowa (odwzorowanie wersji z Zyro/Hostinger) plus prywatny panel
właściciela: zamówienia, zadania, cele, notatki, finanse, zdrowie i dom.

## Uruchomienie

```bash
npm run dev   # http://localhost:3410
```

Pierwsze uruchomienie: `cp .env.example .env` i uzupełnić. Strona działa bez bazy;
panel i zamówienia potrzebują MySQL lub MariaDB w `DATABASE_URL`.

## Stack

Next.js 16 (App Router, Turbopack) · React 19 · TypeScript · Tailwind CSS 4 ·
Prisma 7 + MySQL/MariaDB · Auth.js v5 (logowanie Google)

## Struktura

- `src/app/(strona)/` — część publiczna: `/`, `/o-mnie`, `/sklep`, `/sklep/[slug]`, `/narzedzia`, `/kontakt`, `/koszyk`
- `src/app/panel/` — część prywatna: start, zamówienia, zadania, cele, notatki, aplikacje, finanse, zdrowie, dom
- `src/app/(strona)/zamowienie/[token]` — strona zamówienia dla klienta
- `src/app/api/stripe/webhook` — powiadomienia o płatnościach
- `src/app/logowanie/` — ekran logowania Google
- `src/proxy.ts` — odsiewa niezalogowanych, zanim żądanie dotrze do `/panel`
- `src/lib/sesja.ts` — warstwa dostępu do danych; każde zapytanie panelu idzie tędy
- `src/server/` — akcje serwerowe (zapisy) i odczyty panelu
- `prisma/schema.prisma` — model danych
- `src/lib/site.ts` — dane kontaktowe, nawigacja, logotypy, pytania, opinie
- `src/lib/oferta.ts` — produkty, ceny i treść stron produktów
- `src/server/zapytanie-actions.ts` — formularz kontaktowy i koszyk

## Logowanie Google — co trzeba zrobić raz

Panel wpuszcza wyłącznie adresy wypisane w `PANEL_EMAILS`. Samo konto Google
nie wystarcza, więc nawet po wycieku linku nikt obcy nie wejdzie.

1. [Google Cloud Console](https://console.cloud.google.com/) → utwórz projekt
   (albo wybierz istniejący).
2. **APIs & Services → OAuth consent screen**: typ **External**, nazwa aplikacji,
   e-mail kontaktowy. Ekran może zostać w trybie *Testing* — wtedy dodaj swój
   adres w sekcji **Test users**.
3. **APIs & Services → Credentials → Create credentials → OAuth client ID**,
   typ **Web application**. W **Authorized redirect URIs** wpisz:
   - `http://localhost:3410/api/auth/callback/google` — do pracy lokalnej
   - `https://lukaszdobija.pl/api/auth/callback/google` — po wdrożeniu
4. Skopiuj *Client ID* i *Client secret* do `.env` jako `AUTH_GOOGLE_ID`
   i `AUTH_GOOGLE_SECRET`, a swój adres e-mail do `PANEL_EMAILS`.
5. Zrestartuj `npm run dev`.

Dopóki tych dwóch zmiennych nie ma, `/logowanie` zamiast martwego przycisku
pokazuje komunikat, czego brakuje.

## Baza

Aplikacja sama wykonuje brakujące pliki z `prisma/migrations` przed pierwszym
zapytaniem (`src/lib/baza.ts`). Zmiana schematu: nowy katalog, np. `0002_opis`,
z plikiem `migration.sql`; wykonanych migracji nie edytuj.

```bash
npm run db:studio    # podgląd danych
```

Wdrożenie strony i panelu na Hostingerze: patrz [WDROZENIE.md](WDROZENIE.md).

## Stary panel, gałąź `main`, do wyłączenia (VPS crm.lddb.pl — 186.240.144.109)

Strona siedzi obok TIP4ME (:3000) i CRM (:3100), tym samym wzorem co TIP4ME:

- kod: `/opt/lukaszdobija/app` (użytkownik systemowy `strona`), konfiguracja w `app/.env`
- usługa: `lukaszdobija.service`, słucha tylko na `127.0.0.1:3101`
- baza: systemowy PostgreSQL, baza i rola `panel`
- nginx: `/etc/nginx/sites-available/lukaszdobija-lukaszdb.online.conf` dla `lukaszdb.online` i `www`

Aktualizacja po wypchnięciu zmian na `main`:

```bash
ssh root@crm.lddb.pl 'cd /opt/lukaszdobija/app \
  && sudo -u strona git pull --ff-only \
  && sudo -u strona npm ci \
  && sudo -u strona npm run build \
  && sudo -u strona npx prisma migrate deploy \
  && systemctl restart lukaszdobija.service'
```

## Tokeny designu (`src/app/globals.css`)

| token | wartość |
| --- | --- |
| `--color-ink` | `#1d1e20` — ciemne sekcje |
| `--color-lime` | `#aadb17` — przyciski |
| `--color-lime-bright` | `#c1f325` — hover / przycisk formularza |
| `--color-lime-ink` | `#0a1310` — tekst na limonce |
| `--color-muted` | `#5e6266` — ceny przekreślone, daty |

Font: Roboto (`@fontsource-variable/roboto`), nagłówki 48/40 px bold, tekst 18 px.

## Do zrobienia

Strona nie pokazuje pustych miejsc: element pojawia się dopiero po uzupełnieniu danych.

| Co | Gdzie |
| --- | --- |
| Opinie klientów | `opinie` w `src/lib/site.ts` |
| Regulamin i polityka prywatności: projekty do sprawdzenia przez prawnika, potem podstrony i linki w stopce | `dokumenty/`, `src/components/Footer.tsx` |
| Skrzynka do wysyłki formularza (`SMTP_*`) | `.env` |
| Przelew i płatności online: wyłączone do czasu regulaminu | `WDROZENIE.md` |
| Adres firmy w dokumentach, stawka VAT na e-booki (dziś 23%, `VAT_PROCENT` w `src/lib/oferta.ts`) do potwierdzenia z księgowością | `dokumenty/` |
