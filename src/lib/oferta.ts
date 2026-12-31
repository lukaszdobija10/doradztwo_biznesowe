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
    nazwa: "Skuteczna sprzedaż B2B",
    kategoria: "ebooki",
    etykieta: "E-book",
    opis: "Podręcznik handlowca: od pierwszego kontaktu, przez ofertę i negocjacje, po opiekę nad klientem. Na końcu plan wdrożenia na 30, 60 i 90 dni.",
    netto: 99,
    cechy: [
      ["Format", "PDF na e-mail"],
      ["Objętość", "Około 660 stron"],
      ["Zakres", "37 rozdziałów"],
      ["Dla kogo", "Handlowcy B2B"],
    ],
    akcja: { typ: "koszyk" },
    strona: {
      wstep:
        "Ten podręcznik porządkuje pracę na trzech poziomach: kim jesteś, jak sprzedajesz i co robisz. Nie chodzi o to, żebyś potrafił więcej powiedzieć o sprzedaży, tylko żebyś lepiej ją wykonywał.",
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
              "Fundamenty, model harwardzki, BATNA i ZOPA, fazy, taktyki i ustępstwa, asertywność, emocje i 20 mechanizmów obronnych.",
          },
          {
            pytanie: "6. Klient po zakupie",
            odpowiedz:
              "Onboarding i reklamacje, retencja i reaktywacja, cross-selling, up-selling i polecenia, praca z kluczowym klientem.",
          },
          {
            pytanie: "7. System pracy i wdrożenie",
            odpowiedz:
              "Matematyka sprzedaży, CRM i pipeline, portfel klientów i czas, autocoaching, AI i sprzedaż hybrydowa, plan 30–60–90 dni ze studium przypadku.",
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
    nazwa: "Nowy Manager",
    kategoria: "ebooki",
    etykieta: "E-book",
    opis: "Podręcznik dla początkujących menedżerów: od pierwszych tygodni po awansie, przez cele i delegowanie, po trudne rozmowy i rozstania.",
    netto: 99,
    cechy: [
      ["Format", "PDF na e-mail"],
      ["Objętość", "Około 1060 stron"],
      ["Zakres", "37 rozdziałów"],
      ["Dla kogo", "Początkujący menedżerowie"],
    ],
    akcja: { typ: "koszyk" },
    strona: {
      wstep:
        "Po awansie odpowiadasz już nie tylko za własną pracę, ale za to, jak pracuje cały zespół. „Nowy Manager” prowadzi przez tę zmianę: łączy modele zarządzania, psychologię i badania z przykładami z pracy oraz ćwiczeniami.",
      dlaKogo: [
        "Dla specjalistów, którzy właśnie awansowali na przełożonego",
        "Dla menedżerów, którzy zarządzają dawnymi kolegami",
        "Dla osób, które zarządzają intuicyjnie i chcą wiedzieć, co działa",
        "Dla kierowników, którzy odkładają trudne rozmowy",
      ],
      lista: {
        tytul: "Czego się nauczysz",
        punkty: [
          "Objąć zespół i ustalić zasady współpracy",
          "Dobierać styl kierowania do osoby i zadania",
          "Wyznaczać cele, delegować i rozliczać z ustaleń",
          "Dawać informację zwrotną i prowadzić trudne rozmowy",
          "Reagować na niską wydajność i konflikt w zespole",
          "Rekrutować, wdrażać i rozwijać pracowników",
          "Budować dobrą relację z własnym przełożonym",
        ],
      },
      program: {
        tytul: "Co jest w środku",
        wstep:
          "37 rozdziałów w sześciu częściach, prawie każdy z ćwiczeniem. Rozwiń część, żeby zobaczyć tematy.",
        moduly: [
          {
            pytanie: "1. Rola i rozwój menedżera",
            odpowiedz:
              "Przejście od specjalisty do przełożonego, zarządzanie a przywództwo, struktura firmy, władza i autorytet, etyka, kompetencje, inteligencja emocjonalna, zarządzanie sobą.",
          },
          {
            pytanie: "2. Psychologia człowieka i decyzji",
            odpowiedz:
              "Osobowość i sytuacja, błędy poznawcze, mechanizmy obronne i reakcje na krytykę, teorie motywacji, sprawiedliwość w pracy, satysfakcja i zaangażowanie.",
          },
          {
            pytanie: "3. Komunikacja i style kierowania",
            odpowiedz:
              "Aktywne słuchanie i asertywność, sześć stylów Golemana, przywództwo sytuacyjne SLII, informacja zwrotna (FUKO, SBI), instruktaż, mentoring i coaching (GROW, OSKAR).",
          },
          {
            pytanie: "4. Budowanie i prowadzenie zespołu",
            odpowiedz:
              "Model Tuckmana, role Belbina, kultura organizacyjna, zaufanie i bezpieczeństwo psychologiczne, exposé szefa i kodeks współpracy, konflikt i negocjacje.",
          },
          {
            pytanie: "5. Organizacja pracy i zarządzanie wynikami",
            odpowiedz:
              "Cele (MBO, SMART, KPI, OKR), delegowanie, czas i priorytety, spotkania i rozmowy 1:1, współpraca między działami, rozwiązywanie problemów, zarządzanie zmianą.",
          },
          {
            pytanie: "6. Zarządzanie ludźmi i relacjami w organizacji",
            odpowiedz:
              "Efektywność i niska wydajność, trudne rozmowy, rekrutacja, onboarding i rozwój, rozstanie z pracownikiem, zarządzanie w górę.",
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
    slug: "bledy-poznawcze",
    nazwa: "Błędy poznawcze",
    kategoria: "ebooki",
    etykieta: "E-book",
    opis: "35 mechanizmów, które rządzą decyzjami: Twoimi, Twojego zespołu i Twoich klientów. Jak działają, jak je rozpoznać i jak się przed nimi bronić.",
    netto: 59,
    cechy: [
      ["Format", "PDF na e-mail"],
      ["Zakres", "35 mechanizmów"],
      ["Praktyka", "5 checklist i test"],
      ["Wdrożenie", "Plan na 14 dni"],
    ],
    akcja: { typ: "koszyk" },
    strona: {
      wstep:
        "Skrót myślowy, który przy zakupie kawy kosztuje złotówkę, przy decyzji biznesowej potrafi kosztować dziesiątki tysięcy. Takich skrótów nie da się wyłączyć, ale można rozpoznać sytuacje, w których kosztują, i mieć na nie gotową procedurę.",
      dlaKogo: [
        "Dla właścicieli firm, którzy decydują o pieniądzach i ludziach",
        "Dla menedżerów sprzedaży, którzy oceniają zespół i prognozy",
        "Dla handlowców, którzy chcą uczciwie ułatwiać klientom decyzję",
        "Dla osób prowadzących e-commerce, które układają ofertę i ceny",
      ],
      lista: {
        tytul: "Co znajdziesz przy każdym mechanizmie",
        punkty: [
          "Opis działania i sygnały rozpoznawcze",
          "Przykład z życia oraz z biznesu i sprzedaży",
          "Koszt błędu",
          "Obronę krok po kroku",
          "Uczciwe zastosowanie, bez manipulacji",
          "Pytanie kontrolne do własnej decyzji",
        ],
      },
      program: {
        tytul: "Co jest w środku",
        wstep: "Cztery części tematyczne i część praktyczna. Rozwiń, żeby zobaczyć tematy.",
        moduly: [
          {
            pytanie: "1. Jak mózg upraszcza informacje",
            odpowiedz:
              "Mechanizmy 1–6, między innymi efekt potwierdzenia, heurystyka dostępności, błąd przeżywalności i efekt świeżości.",
          },
          {
            pytanie: "2. Ocena ludzi, siebie i przeszłości",
            odpowiedz:
              "Mechanizmy 7–15, między innymi efekt aureoli, błąd atrybucji, efekt Dunninga-Krugera, klątwa wiedzy i ślepa plamka.",
          },
          {
            pytanie: "3. Decyzje, pieniądze i ryzyko",
            odpowiedz:
              "Mechanizmy 16–24, między innymi zakotwiczenie, awersja do straty, utopione koszty, błąd planowania i paradoks wyboru.",
          },
          {
            pytanie: "4. Wpływ społeczny, sprzedaż i marketing",
            odpowiedz:
              "Mechanizmy 25–35, między innymi społeczny dowód słuszności, niedobór i pilność, wzajemność, autorytet i efekt przynęty.",
          },
          {
            pytanie: "Część praktyczna",
            odpowiedz:
              "Audyt własnej decyzji, audyt oferty i procesu sprzedaży, pięć checklist, plan ćwiczeń na 14 dni i test scenariuszowy z kluczem odpowiedzi.",
          },
        ],
      },
      cta: {
        tytul: "Stoisz przed ważną decyzją?",
        przycisk: "Umów konsultację",
        temat: "konsultacja-biznesowa",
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
