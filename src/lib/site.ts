export const kontakt = {
  telefon: "799 177 997",
  telefonHref: "tel:+48799177997",
  email: "kontakt@lukaszdobija.pl",
  nip: "646 285 24 27",
  firma: "Doradztwo Biznesowe Łukasz Dobija",
};

/** Właściwy adres strony; pod każdym innym strona prosi wyszukiwarki o pominięcie. */
export const ADRES = "https://lukaszdobija.pl";
export const INDEKSOWANA = process.env.SITE_URL?.replace(/\/$/, "") === ADRES;

/**
 * Adres serwera z panelem, gdy działa osobno (np. https://lukaszdb.online).
 * Puste = panel jest w tej aplikacji i potrzebuje DATABASE_URL oraz AUTH_*.
 */
export const PANEL_URL = process.env.PANEL_URL?.replace(/\/$/, "") ?? "";

export const CRM_URL = "https://www.crm.lddb.pl";
export const TIP4ME_URL = "https://www.tip4me.pl";

export const nawigacja = [
  { label: "O mnie", href: "/o-mnie" },
  { label: "Sklep", href: "/sklep" },
  { label: "Narzędzia", href: "/narzedzia" },
  // Planer to osobny dokument, poza układem strony: otwiera demo albo planer zalogowanej osoby.
  { label: "Planer", href: "/planer", osobny: true },
  { label: "Kontakt", href: "/kontakt" },
];

export type Pytanie = { pytanie: string; odpowiedz: string };

export const kroki = [
  { tytul: "Kontakt", opis: "Piszesz do mnie i ustalamy termin." },
  { tytul: "Ankieta", opis: "Wypełniasz krótką ankietę, żebym mógł się przygotować." },
  { tytul: "Spotkanie", opis: "Rozmawiamy 60–90 minut, online lub stacjonarnie." },
  { tytul: "Plan", opis: "Dostajesz podsumowanie z rekomendacjami i checklistą." },
];

export const marki = [
  { src: "/logos/orange.png", nazwa: "Orange" },
  // Te dwa pliki mają szeroki margines wokół znaku, stąd powiększenie.
  { src: "/logos/upc.png", nazwa: "UPC Polska", skala: 1.6 },
  { src: "/logos/link-mobility.webp", nazwa: "Link Mobility", skala: 2.6 },
  { src: "/logos/superauto.png", nazwa: "Superauto.pl" },
  { src: "/logos/moris.png", nazwa: "Moris" },
];

export const pytania: Pytanie[] = [
  {
    pytanie: "Dla kogo jest doradztwo?",
    odpowiedz:
      "Dla właścicieli firm, menedżerów oraz liderów sprzedaży i marketingu, którzy podejmują decyzje mające wpływ na wzrost.",
  },
  {
    pytanie: "Jak wygląda konsultacja?",
    odpowiedz:
      "Przed spotkaniem dostajesz krótką ankietę. Rozmawiamy 60–90 minut, a potem otrzymujesz podsumowanie z rekomendacjami i checklistą działań.",
  },
  {
    pytanie: "Czy pracujesz zdalnie?",
    odpowiedz: "Tak. Spotykamy się online, a lokalnie także stacjonarnie.",
  },
  {
    pytanie: "Czy wycena jest bezpłatna?",
    odpowiedz: "Tak. Napisz przez formularz albo zadzwoń.",
  },
  {
    pytanie: "Czy prowadzisz szkolenia dla zespołów?",
    odpowiedz:
      "Tak. Szkolenie sprzedażowe trwa 5 godzin i może być warsztatem zamkniętym albo sesją dla mniejszej grupy, stacjonarnie lub online.",
  },
  {
    pytanie: "Z jakimi tematami mogę przyjść?",
    odpowiedz:
      "Najczęściej to model sprzedaży, priorytety wzrostu, procesy, skuteczność zespołu, oferta i ceny albo trudna decyzja biznesowa.",
  },
  {
    pytanie: "Jakie masz doświadczenie?",
    odpowiedz:
      "Zarządzałem sprzedażą i obsługą klienta w Orange, UPC Polska, Link Mobility i Superauto.pl. Dziś odpowiadam za sprzedaż e-commerce w Moris.",
  },
  {
    pytanie: "Jak dostanę e-book po zakupie?",
    odpowiedz: "Wysyłam plik PDF na Twój adres e-mail, gdy wpłynie płatność.",
  },
];

/** Tylko prawdziwe opinie. Dopóki lista jest pusta, sekcja się nie pokazuje. */
export const opinie: { tresc: string; autor: string; firma?: string }[] = [];
