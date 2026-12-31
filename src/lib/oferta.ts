import type { Pytanie } from "@/lib/site";

export const kategorie = [
  { id: "doradztwo", nazwa: "Doradztwo" },
  { id: "szkolenia", nazwa: "Szkolenia" },
  { id: "ebooki", nazwa: "E-booki" },
  { id: "cyfryzacja", nazwa: "Cyfryzacja" },
] as const;

export type Kategoria = (typeof kategorie)[number]["id"];

export type Produkt = {
  slug: string;
  nazwa: string;
  kategoria: Kategoria;
  etykieta: string;
  opis?: string;
  /** Cena netto w złotych. Na stronie główną kwotą jest brutto, liczone z VAT. */
  netto?: number;
  /** Tekst pokazywany zamiast kwoty. */
  cenaTekst?: string;
  /**
   * Obniżka. Przepisy o cenach wymagają podania najniższej ceny z 30 dni,
   * dlatego obie wartości wpisuje się razem albo wcale. Obie są brutto.
   */
  promocja?: { cenaPrzed: number; najnizsza30: number };
  cechy?: [string, string][];
  /** `koszyk` = można dodać do koszyka, `link` = przycisk prowadzi dalej. */
  akcja: { typ: "koszyk" } | { typ: "link"; tekst: string; href: string };
  /** Pełna strona produktu pod /sklep/[slug]. */
  strona?: {
    wstep: string;
    dlaKogo: string[];
    lista: { tytul: string; punkty: string[] };
    program?: { tytul: string; wstep: string; moduly: Pytanie[] };
    kroki?: boolean;
    /** `temat` = slug innego produktu, o który pyta formularz. */
    cta: { tytul: string; przycisk: string; temat?: string };
  };
};

export const produkty: Produkt[] = [
  {
    slug: "konsultacja-biznesowa",
    nazwa: "Konsultacja biznesowa",
    kategoria: "doradztwo",
    etykieta: "Doradztwo i konsulting",
    opis: "Rozmowa doradczo-strategiczna o Twoim realnym celu lub problemie biznesowym. Z konkretami, które możesz wdrożyć od razu.",
    netto: 299,
    cechy: [
      ["Czas", "60–90 min"],
      ["Forma", "Online lub stacjonarnie"],
      ["Przed spotkaniem", "Krótka ankieta"],
      ["Po spotkaniu", "Rekomendacje i checklista"],
    ],
    akcja: {
      typ: "link",
      tekst: "Zarezerwuj termin",
      href: "/kontakt?temat=konsultacja-biznesowa",
    },
    strona: {
      wstep:
        "Skupiamy się na Twoim realnym celu lub problemie biznesowym. Wychodzisz z konkretami, które możesz wdrożyć od razu.",
      dlaKogo: [
        "Dla właścicieli firm, którzy chcą przemyśleć swój model działania",
        "Dla menedżerów, którzy chcą poprawić wyniki zespołu",
        "Dla liderów sprzedaży i marketingu, którzy szukają świeżego spojrzenia",
        "Dla osób podejmujących decyzje, które mają wpływ na wzrost",
      ],
      lista: {
        tytul: "Najczęstsze tematy",
        punkty: [
          "Analiza obecnego modelu sprzedaży lub strategii",
          "Określenie priorytetów i kluczowych dźwigni wzrostu",
          "Przegląd procesów: co działa, a co hamuje firmę",
          "Wzmocnienie skuteczności zespołu: cele, komunikacja, motywacja",
          "Uporządkowanie oferty, komunikacji lub strategii cenowej",
          "Wsparcie w podjęciu trudnej decyzji biznesowej",
        ],
      },
      kroki: true,
      cta: { tytul: "Opowiedz mi o swoim celu.", przycisk: "Zarezerwuj termin" },
    },
  },
  {
    slug: "szkolenie-sprzedaz",
    nazwa: "Szkolenie: sprzedaż",
    kategoria: "szkolenia",
    etykieta: "Szkolenie",
    opis: "Dla handlowców i zespołów, które chcą uporządkować proces sprzedaży, od otwarcia do zamknięcia.",
    netto: 499,
    cechy: [
      ["Czas", "5 godzin"],
      ["Forma", "Online lub stacjonarnie"],
      ["Program", "5 modułów"],
      ["Grupa", "Warsztat lub mała grupa"],
    ],
    akcja: { typ: "koszyk" },
    strona: {
      wstep:
        "Uporządkujesz proces sprzedaży, od otwarcia do zamknięcia, i poznasz konkretne narzędzia oraz język wpływu, które działają tu i teraz.",
      dlaKogo: [
        "Dla handlowców, którzy chcą podnieść swoją skuteczność",
        "Dla zespołów sprzedaży: infolinia, sprzedaż stacjonarna, e-commerce, B2B",
        "Dla firm, które chcą zbudować spójny standard obsługi klienta",
        "Dla liderów, którzy chcą rozwijać swoje zespoły w sposób uporządkowany",
      ],
      lista: {
        tytul: "Co osiągniesz",
        punkty: [
          "Wyższą skuteczność: więcej finalizacji i wyższe konwersje",
          "Swobodę w rozmowach z różnymi typami klientów",
          "Uporządkowany proces sprzedaży, od otwarcia do zamknięcia",
          "Konkretne narzędzia i język wpływu",
          "Większą pewność siebie i zaangażowanie handlowców",
        ],
      },
      program: {
        tytul: "Program szkolenia",
        wstep: "Pięć modułów, 5 godzin. Rozwiń moduł, żeby zobaczyć szczegóły.",
        moduly: [
          {
            pytanie: "1. Psychologia sprzedaży",
            odpowiedz: "Motywacja klienta i postawa handlowca.",
          },
          {
            pytanie: "2. Struktura skutecznej rozmowy",
            odpowiedz:
              "Otwarcie rozmowy i budowanie relacji, badanie potrzeb, prezentacja oferty językiem korzyści, negocjowanie i zamykanie sprzedaży.",
          },
          { pytanie: "3. Pokonywanie obiekcji", odpowiedz: "Praca z „nie”." },
          {
            pytanie: "4. Typy osobowości",
            odpowiedz: "Dopasowanie stylu sprzedaży do klienta.",
          },
          {
            pytanie: "5. Postawa i mentalność",
            odpowiedz:
              "Nastawienie na sukces, radzenie sobie z odrzuceniem i presją, samodyscyplina, energia i odporność psychiczna.",
          },
        ],
      },
      cta: { tytul: "Szkolenie dla całego zespołu?", przycisk: "Zapytaj o warsztat zamknięty" },
    },
  },
  {
    slug: "szkolenie-zarzadzanie",
    nazwa: "Szkolenie: zarządzanie",
    kategoria: "szkolenia",
    etykieta: "Szkolenie",
    opis: "Dla osób, które prowadzą zespół sprzedaży lub obsługi klienta. Zakres dobieramy do Twojego zespołu.",
    netto: 799,
    cechy: [
      ["Czas", "Ustalamy razem"],
      ["Zakres", "Dobrany do zespołu"],
      ["Program", "4 obszary"],
      ["Dla kogo", "Kierownicy i menedżerowie"],
    ],
    akcja: {
      typ: "link",
      tekst: "Ustal zakres",
      href: "/kontakt?temat=szkolenie-zarzadzanie",
    },
    strona: {
      wstep:
        "Uporządkujesz sposób, w jaki prowadzisz zespół sprzedaży lub obsługi klienta. Zanim zaczniemy, ustalamy, które obszary są dla Was najważniejsze i ile czasu im poświęcimy.",
      dlaKogo: [
        "Dla osób, które właśnie awansowały i zarządzają dawnymi kolegami",
        "Dla menedżerów, którzy zarządzają intuicyjnie i chcą to poukładać",
        "Dla liderów, którzy odkładają trudne rozmowy",
        "Dla kierowników, którzy mają dość gaszenia pożarów",
      ],
      lista: {
        tytul: "Nad czym pracujemy",
        punkty: [
          "Styl zarządzania dopasowany do osoby i sytuacji",
          "Rekrutacja i wdrożenie nowych osób",
          "Cele i delegowanie, z których da się rozliczyć",
          "Feedback i rozmowy, które coś zmieniają",
          "Konflikty i trudne decyzje w zespole",
        ],
      },
      program: {
        tytul: "Program szkolenia",
        wstep: "Cztery obszary. Wybieramy z nich to, czego potrzebuje Twój zespół.",
        moduly: [
          {
            pytanie: "1. Rola lidera",
            odpowiedz:
              "Zarządzanie a przywództwo, style przywództwa, zarządzanie sytuacyjne.",
          },
          {
            pytanie: "2. Budowanie zespołu",
            odpowiedz: "Rekrutacja, onboarding, role w zespole i etapy jego rozwoju.",
          },
          {
            pytanie: "3. Codzienne zarządzanie",
            odpowiedz: "Cele, delegowanie, czas i priorytety, prowadzenie spotkań.",
          },
          {
            pytanie: "4. Rozwój ludzi i trudne rozmowy",
            odpowiedz:
              "Feedback, motywacja, coaching, konflikt w zespole i rozmowa o zwolnieniu.",
          },
        ],
      },
      cta: { tytul: "Ustalmy, czego potrzebuje Twój zespół.", przycisk: "Napisz do mnie" },
    },
  },
  {
    slug: "podrecznik-sprzedazy",
    nazwa: "Podręcznik sprzedaży",
    kategoria: "ebooki",
    etykieta: "E-book",
    opis: "„Skuteczna sprzedaż B2B” prowadzi handlowca od pierwszego kontaktu, przez ofertę i negocjacje, po opiekę nad klientem. Na końcu czeka plan wdrożenia na 30, 60 i 90 dni.",
    netto: 59,
    cechy: [
      ["Format", "PDF na e-mail"],
      ["Objętość", "Około 660 stron"],
    ],
    akcja: { typ: "koszyk" },
    strona: {
      wstep:
        "„Skuteczna sprzedaż B2B. Podręcznik handlowca” porządkuje pracę na trzech poziomach: kim jesteś, jak sprzedajesz i co robisz. Nie chodzi o to, żebyś potrafił więcej powiedzieć o sprzedaży, tylko żebyś lepiej ją wykonywał.",
      dlaKogo: [
        "Dla handlowców, którzy dużo pracują, a wyniki nie odpowiadają wysiłkowi",
        "Dla osób, które znają techniki, ale nie stosują ich konsekwentnie",
        "Dla sprzedawców, którzy za szybko schodzą z ceny",
        "Dla kierowników, którzy chcą mieć wspólny standard w zespole",
      ],
      lista: {
        tytul: "Czego się nauczysz",
        punkty: [
          "Badać potrzeby metodami 3P, SPIN i Sandlera",
          "Kwalifikować szanse sprzedażowe: BANT, CHAMP, MEDDIC i MEDDPICC",
          "Przygotować ofertę i prowadzić follow-up",
          "Odpowiadać na obiekcje i bronić ceny",
          "Negocjować z przygotowaną alternatywą (BATNA) i planem ustępstw",
          "Utrzymać klienta i rozwijać współpracę po zakupie",
        ],
      },
      program: {
        tytul: "Co jest w środku",
        wstep: "37 rozdziałów w siedmiu częściach. Rozwiń część, żeby zobaczyć tematy.",
        moduly: [
          {
            pytanie: "1. Fundamenty skuteczności",
            odpowiedz:
              "Trzy poziomy skuteczności handlowca, postawa i etyka, wiarygodność i reputacja, nawyki i rozwój kompetencji.",
          },
          {
            pytanie: "2. Klient i jego decyzja",
            odpowiedz:
              "Modele sprzedaży B2B, motywy zakupowe, proces zakupowy i grupa decyzyjna, błędy poznawcze, komunikacja i DISC.",
          },
          {
            pytanie: "3. Od pozyskania do kwalifikacji",
            odpowiedz:
              "Mapa procesu, prospecting i social selling, pierwszy kontakt, badanie potrzeb, Sandler, Challenger i kwalifikacja szans.",
          },
          {
            pytanie: "4. Wartość, oferta i decyzja",
            odpowiedz:
              "Sprzedaż doradcza, prezentacja rozwiązania, storytelling i case study, oferta i follow-up, obiekcje, obrona ceny, zamykanie sprzedaży.",
          },
          {
            pytanie: "5. Negocjacje",
            odpowiedz:
              "Fundamenty, model harwardzki, BATNA i ZOPA, fazy, taktyki i ustępstwa, asertywność i emocje.",
          },
          {
            pytanie: "6. Klient po zakupie",
            odpowiedz:
              "Onboarding i reklamacje, retencja i reaktywacja, cross-selling, up-selling i polecenia, praca z kluczowym klientem.",
          },
          {
            pytanie: "7. System pracy i wdrożenie",
            odpowiedz:
              "Matematyka sprzedaży, CRM i pipeline, portfel klientów i czas, autocoaching, AI i sprzedaż hybrydowa, plan 30–60–90 dni.",
          },
        ],
      },
      cta: {
        tytul: "Wolisz przećwiczyć to z zespołem?",
        przycisk: "Zapytaj o szkolenie",
        temat: "szkolenie-sprzedaz",
      },
    },
  },
  {
    slug: "podrecznik-zarzadzania",
    nazwa: "Podręcznik zarządzania",
    kategoria: "ebooki",
    etykieta: "E-book",
    opis: "„Nowy Manager” to 28 rozdziałów dla osób, które prowadzą zespół sprzedażowy. Każdy daje model, pokazuje, dlaczego działa, i narzędzie do wdrożenia następnego dnia.",
    netto: 59,
    cechy: [
      ["Format", "PDF na e-mail"],
      ["Objętość", "Około 250 stron"],
    ],
    akcja: { typ: "koszyk" },
    strona: {
      wstep:
        "„Nowy Manager. Podręcznik zarządzania” napisałem dla kierownika, który w poniedziałek o 8:00 patrzy na swój zespół i pyta: co zrobić, żeby ci ludzie chcieli pracować lepiej? To teoria osadzona w praktyce, przećwiczona na moim własnym zespole.",
      dlaKogo: [
        "Dla osób, które właśnie awansowały i zarządzają dawnymi kolegami",
        "Dla menedżerów, którzy zarządzają intuicyjnie i chcą wiedzieć, co działa",
        "Dla liderów, którzy kolejny raz przekładają trudną rozmowę",
        "Dla kierowników, którzy mają dość gaszenia pożarów",
      ],
      lista: {
        tytul: "Czego się nauczysz",
        punkty: [
          "Dobierać styl zarządzania do osoby i sytuacji",
          "Rekrutować i wdrażać ludzi przez pierwsze 90 dni",
          "Wyznaczać cele i delegować odpowiedzialność",
          "Dawać feedback i prowadzić rozmowy rozwojowe",
          "Radzić sobie z konfliktem, zmianą i zwolnieniem",
          "Zarządzać własną energią, emocjami i decyzjami",
        ],
      },
      program: {
        tytul: "Co jest w środku",
        wstep: "28 rozdziałów, tu pogrupowanych tematami. Rozwiń, żeby zobaczyć szczegóły.",
        moduly: [
          {
            pytanie: "Rola i postawa lidera",
            odpowiedz:
              "Zarządzanie a przywództwo, style Golemana, zarządzanie sytuacyjne SLII, poziomy przywództwa Maxwella, nastawienie na rozwój, cechy lidera.",
          },
          {
            pytanie: "Budowanie zespołu",
            odpowiedz:
              "Exposé szefa i kodeks zespołu, rekrutacja, onboarding, etapy rozwoju zespołu według Tuckmana, role według Belbina.",
          },
          {
            pytanie: "Codzienne zarządzanie",
            odpowiedz:
              "Zarządzanie przez cele, delegowanie, czas i priorytety, prowadzenie spotkań.",
          },
          {
            pytanie: "Rozwój ludzi",
            odpowiedz:
              "Feedback, motywacja, coaching, mentoring i instruktaż, rozmowa rozwojowa.",
          },
          {
            pytanie: "Trudne sytuacje",
            odpowiedz:
              "Rozmowa z trudnym pracownikiem, konflikt w zespole, zarządzanie zmianą, zwalnianie.",
          },
          {
            pytanie: "Praca nad sobą",
            odpowiedz:
              "Inteligencja emocjonalna, zarządzanie sobą, błędy poznawcze i pułapki decyzyjne, droga od managera do lidera.",
          },
        ],
      },
      cta: {
        tytul: "Wolisz popracować nad tym na żywo?",
        przycisk: "Zapytaj o szkolenie",
        temat: "szkolenie-zarzadzanie",
      },
    },
  },
  {
    slug: "crm",
    nazwa: "CRM",
    kategoria: "cyfryzacja",
    etykieta: "Cyfryzacja",
    opis: "CRM dla mikroprzedsiębiorców: baza klientów, pipeline sprzedaży, zadania i cele w jednym miejscu.",
    akcja: { typ: "link", tekst: "Zobacz", href: "/narzedzia#crm" },
    cenaTekst: "Wycena indywidualna",
  },
  {
    slug: "tip4me",
    nazwa: "TIP4ME",
    kategoria: "cyfryzacja",
    etykieta: "Cyfryzacja",
    opis: "Bezgotówkowy napiwek i ocena obsługi w jednym. Gość skanuje kod QR i płaci telefonem.",
    akcja: { typ: "link", tekst: "Zobacz", href: "/narzedzia#tip4me" },
    cenaTekst: "Wycena indywidualna",
  },
];

export const znajdzProdukt = (slug: string) => produkty.find((p) => p.slug === slug);

export const doKoszyka = (p: Produkt) => p.akcja.typ === "koszyk";

/** Stawka dla całej oferty, także e-booków. */
const VAT_PROCENT = 23;

/** Cena z VAT, zaokrąglona do grosza. */
export const brutto = (p: Produkt) =>
  Math.round((p.netto ?? 0) * (100 + VAT_PROCENT)) / 100;

/** Suma liczona w groszach, żeby ułamki się nie rozjechały. */
export const sumaBrutto = (lista: Produkt[]) =>
  lista.reduce((s, p) => s + Math.round(brutto(p) * 100), 0) / 100;

export const sumaNetto = (lista: Produkt[]) => lista.reduce((s, p) => s + (p.netto ?? 0), 0);

/** 299 → „299 zł”, 367.77 → „367,77 zł”. */
export const zl = (v: number) =>
  `${v.toLocaleString("pl-PL", {
    minimumFractionDigits: Number.isInteger(v) ? 0 : 2,
    maximumFractionDigits: 2,
  })} zł`;
