import { ADRES_FIRMY } from "@/lib/dokumenty";
import { kontakt } from "@/lib/site";

/**
 * Maile do klientów: treść domyślna, stałe bloki i wygląd.
 *
 * Właściciel zmienia w panelu temat, wstęp, zakończenie i podpis. Kwoty, dane do
 * przelewu, odnośniki i potwierdzenie zgody wstawia sklep, więc nie da się ich
 * przypadkiem usunąć. Plik działa też w przeglądarce, na potrzeby podglądu.
 */
export type Klucz = "zamowienie" | "ebook" | "platnosc" | "karty-dostep" | "karty" | "planer-dostep" | "planer-logowanie" | "planer-wnioski";
export type Tresc = { temat: string; wstep: string; zakonczenie: string };
export type Znaczniki = { imie: string; numer: string; ebook?: string };

export type Blok =
  | { typ: "tekst"; tresc: string }
  | { typ: "uwaga"; tresc: string }
  | { typ: "pozycje"; pozycje: [string, string][]; razem: string; netto: string }
  | { typ: "dane"; tytul: string; pary: [string, string][] }
  /** Dłuższe wpisy klienta: pytanie i odpowiedź z zachowanymi wierszami. */
  | { typ: "wpisy"; tytul: string; pary: [string, string][] }
  | { typ: "przycisk"; tekst: string; href: string };

export const WIADOMOSCI: Record<
  Klucz,
  { nazwa: string; kiedy: string; stale: string; znaczniki: (keyof Znaczniki)[]; domyslna: Tresc }
> = {
  zamowienie: {
    nazwa: "Potwierdzenie zamówienia",
    kiedy: "Wychodzi od razu po złożeniu zamówienia.",
    stale: "lista produktów z kwotami, dane do przelewu, przycisk do strony zamówienia i odnośnik do regulaminu",
    znaczniki: ["imie", "numer"],
    domyslna: {
      temat: "Zamówienie {numer}",
      wstep: "Dziękuję za zamówienie {numer}.",
      zakonczenie: "Masz pytania? Odpowiedz na tę wiadomość.",
    },
  },
  ebook: {
    nazwa: "Wysyłka e-booka",
    kiedy: "Wychodzi po wpłacie, razem z plikiem PDF.",
    stale: "przycisk do pobrania, lista produktów z kwotami, potwierdzenie zgody i odnośnik do regulaminu",
    znaczniki: ["imie", "numer", "ebook"],
    domyslna: {
      temat: "Twój e-book: {ebook}",
      wstep: "Płatność za zamówienie {numer} dotarła. Dziękuję.",
      zakonczenie: "E-book jest dla Ciebie. Proszę, nie udostępniaj go dalej.",
    },
  },
  platnosc: {
    nazwa: "Płatność dotarła",
    kiedy: "Wychodzi po wpłacie tylko wtedy, gdy sklep nie ma pliku do wysłania.",
    stale: "lista produktów z kwotami i przycisk do strony zamówienia",
    znaczniki: ["imie", "numer"],
    domyslna: {
      temat: "Zamówienie {numer}: płatność dotarła",
      wstep: "Płatność za zamówienie {numer} dotarła. Dziękuję.",
      zakonczenie: "E-book wyślę na ten adres e-mail.",
    },
  },
  "karty-dostep": {
    nazwa: "Dostęp do kart",
    kiedy: "Wychodzi po wpłacie za karty do coachingu. Gdy w zamówieniu jest też e-book, link do kart trafia do maila z e-bookiem.",
    stale: "przycisk otwierający karty, lista produktów z kwotami, potwierdzenie zgody i odnośnik do regulaminu",
    znaczniki: ["imie", "numer"],
    domyslna: {
      temat: "Twoje karty do coachingu",
      wstep: "Płatność za zamówienie {numer} dotarła. Dziękuję.",
      zakonczenie: "Ten link jest dla Ciebie. Proszę, nie udostępniaj go dalej.",
    },
  },
  karty: {
    nazwa: "Podsumowanie sesji z kart",
    kiedy: "Wychodzi, gdy ktoś po sesji z kartami wyśle sobie podsumowanie.",
    stale: "plan działania i notatki z kart oraz informacja, skąd jest ten mail. W załączniku jest PDF",
    znaczniki: [],
    domyslna: {
      temat: "Plan działania po sesji",
      wstep: "Oto podsumowanie Twojej sesji z kartami „Za nami, przed nami”. Ten sam plan jest w załączniku PDF.",
      zakonczenie: "Masz pytania? Odpowiedz na tę wiadomość.",
    },
  },
  "planer-dostep": {
    nazwa: "Dostęp do planera",
    kiedy: "Wychodzi po wpłacie za planer. Gdy w zamówieniu jest też e-book, dostęp do planera trafia do maila z e-bookiem.",
    stale: "przycisk otwierający planer, sposób logowania, lista produktów z kwotami, informacja o odstąpieniu i odnośnik do regulaminu",
    znaczniki: ["imie", "numer"],
    domyslna: {
      temat: "Twój planer jest gotowy",
      wstep: "Płatność za zamówienie {numer} dotarła. Dziękuję.",
      zakonczenie: "Masz pytania? Odpowiedz na tę wiadomość.",
    },
  },
  "planer-logowanie": {
    nazwa: "Logowanie do planera",
    kiedy: "Wychodzi, gdy klient planera poprosi o link do logowania.",
    stale: "przycisk logowania i informacja, jak długo działa",
    znaczniki: [],
    domyslna: {
      temat: "Link do Twojego planera",
      wstep: "Oto link, który otworzy Twój planer.",
      zakonczenie: "Masz pytania? Odpowiedz na tę wiadomość.",
    },
  },
  "planer-wnioski": {
    nazwa: "Wnioski z planera",
    kiedy: "Wychodzi, gdy ktoś w planerze wyśle sobie dokumentację wniosków.",
    stale: "zakres i spis części dokumentu. W załączniku jest PDF",
    znaczniki: [],
    domyslna: {
      temat: "Wnioski i myśli z planera",
      wstep: "W załączniku jest pełna dokumentacja wniosków i myśli z Twojego planera.",
      zakonczenie: "Masz pytania? Odpowiedz na tę wiadomość.",
    },
  },
};

export const PODPIS_DOMYSLNY = `Łukasz Dobija\ntel. ${kontakt.telefon}`;

export const OPIS_ZNACZNIKA: Record<keyof Znaczniki, string> = {
  imie: "imię i nazwisko klienta",
  numer: "numer zamówienia",
  ebook: "tytuł kupionego e-booka",
};

/** Znaczniki w klamrach, których ta wiadomość nie zna, np. literówka `{numr}`. */
export const nieznaneZnaczniki = (tekst: string, dozwolone: string[]) =>
  [...tekst.matchAll(/\{([^{}\s]+)\}/g)].map((m) => m[1]).filter((z) => !dozwolone.includes(z));

/** Wpisy z kart: „www.cos.pl” przestaje być odnośnikiem, a tekst dalej się czyta. */
export const bezOdnosnikow = (t: string) => t.replace(/:\/\//g, " ").replace(/\.(?=\p{L})/gu, ". ");

/** Imię wpisuje klient, więc nie może przemycić do maila odnośnika. */
const bezAdresow = (imie: string) => imie.replace(/[/:]+|\.(?=\S)/g, " ");

const wstaw = (tekst: string, z: Znaczniki) =>
  tekst.replace(/\{(imie|numer|ebook)\}/g, (_, n: keyof Znaczniki) =>
    n === "imie" ? bezAdresow(z.imie) : (z[n] ?? ""),
  );

const html = (t: string) =>
  t.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

const P = "margin:0 0 16px;font-size:16px;line-height:1.6;color:#1d1e20;";

/** Pusty wiersz dzieli akapity, zwykły łamie linię; adresy https stają się odnośnikami. */
const akapity = (tekst: string, styl = P) =>
  tekst
    .trim()
    .split(/\n\s*\n/)
    .filter(Boolean)
    .map(
      (a) =>
        `<p style="${styl}">${html(a.trim())
          .replace(/https:\/\/[^\s<]+[^\s<.,;:!?)]/g, (u) => `<a href="${u}" style="color:#1d1e20;">${u}</a>`)
          .replace(/\n/g, "<br>")}</p>`,
    )
    .join("");

const tabela = (wiersze: string, styl = "margin:8px 0 24px;") =>
  `<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="${styl}">${wiersze}</table>`;

function blokHtml(b: Blok): string {
  switch (b.typ) {
    case "tekst":
      return akapity(b.tresc);
    case "uwaga":
      return akapity(b.tresc, "margin:0 0 16px;font-size:13px;line-height:1.6;color:#5e6266;");
    case "przycisk":
      return `<table role="presentation" cellpadding="0" cellspacing="0" style="margin:8px 0 24px;"><tr><td style="background:#aadb17;border-radius:999px;"><a href="${html(b.href)}" style="display:inline-block;padding:14px 28px;font-size:15px;font-weight:700;color:#0a1310;text-decoration:none;">${html(b.tekst)}</a></td></tr></table>`;
    case "pozycje": {
      const k = "padding:12px 0;border-top:1px solid #d9d9d6;font-size:16px;line-height:1.4;color:#1d1e20;";
      return tabela(
        b.pozycje
          .map(
            ([n, c]) =>
              `<tr><td style="${k}">${html(n)}</td><td align="right" style="${k}white-space:nowrap;">${html(c)}</td></tr>`,
          )
          .join("") +
          `<tr><td style="${k}border-top:2px solid #1d1e20;">Razem z VAT</td><td align="right" style="${k}border-top:2px solid #1d1e20;white-space:nowrap;"><strong style="font-size:20px;">${html(b.razem)}</strong><br><span style="font-size:13px;color:#5e6266;">${html(b.netto)} netto</span></td></tr>`,
      );
    }
    case "wpisy":
      return `<h2 style="margin:24px 0 0;font-size:20px;line-height:1.3;color:#1d1e20;">${html(b.tytul)}</h2>${tabela(
        b.pary
          .map(
            ([n, w]) =>
              `<tr><td style="padding:14px 0;border-bottom:1px solid #d9d9d6;font-size:16px;line-height:1.5;color:#1d1e20;"><span style="font-size:13px;color:#5e6266;">${html(n)}</span><br>${html(w).replace(/\n/g, "<br>")}</td></tr>`,
          )
          .join(""),
      )}`;
    case "dane":
      return tabela(
        `<tr><td style="background:#f1f1f1;border-radius:8px;padding:20px;"><strong style="font-size:16px;color:#1d1e20;">${html(b.tytul)}</strong>${b.pary
          .map(
            ([n, w]) =>
              `<p style="margin:12px 0 0;font-size:16px;line-height:1.4;color:#1d1e20;"><span style="font-size:13px;color:#5e6266;">${html(n)}</span><br><strong>${html(w)}</strong></p>`,
          )
          .join("")}</td></tr>`,
      );
  }
}

function blokTekst(b: Blok): string {
  switch (b.typ) {
    case "tekst":
    case "uwaga":
      return b.tresc;
    case "przycisk":
      return `${b.tekst}\n${b.href}`;
    case "pozycje":
      return [...b.pozycje.map(([n, c]) => `- ${n}, ${c} brutto`), `Razem: ${b.razem} brutto (${b.netto} netto)`].join("\n");
    case "wpisy":
      return [b.tytul, ...b.pary.map(([n, w]) => `${n}\n${w}`)].join("\n\n");
    case "dane":
      return [`${b.tytul}:`, ...b.pary.map(([n, w]) => `${n}: ${w}`)].join("\n");
  }
}

/** Gotowy mail: temat, wersja HTML i zwykły tekst dla prostych programów pocztowych. */
export function zbudujMail({
  tresc,
  podpis,
  znaczniki,
  bloki,
  strona,
}: {
  tresc: Tresc;
  podpis: string;
  znaczniki: Znaczniki;
  bloki: Blok[];
  /** Adres strony, z którego mail bierze logo. */
  strona: string;
}) {
  const temat = wstaw(tresc.temat, znaczniki).replace(/\s+/g, " ").trim();
  const wstep = wstaw(tresc.wstep, znaczniki).trim();
  const koniec = wstaw(tresc.zakonczenie, znaczniki).trim();

  const tekst = [wstep, ...bloki.map(blokTekst), koniec, podpis.trim()].filter(Boolean).join("\n\n");

  return {
    temat,
    tekst,
    html: `<!DOCTYPE html>
<html lang="pl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="color-scheme" content="light">
<title>${html(temat)}</title>
</head>
<body style="margin:0;padding:0;background:#f1f1f1;font-family:Roboto,Arial,Helvetica,sans-serif;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="background:#f1f1f1;"><tr><td align="center" style="padding:24px 12px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" style="max-width:600px;background:#ffffff;">
<tr><td style="background:#1d1e20;border-bottom:6px solid #aadb17;padding:24px 32px;"><img src="${html(strona)}/img/logo-ld-biale.png" width="190" alt="Łukasz Dobija, doradztwo biznesowe" style="display:block;border:0;width:190px;max-width:100%;height:auto;color:#ffffff;font-size:18px;font-weight:700;"></td></tr>
<tr><td style="padding:32px 32px 16px;">${akapity(wstep)}${bloki.map(blokHtml).join("")}${akapity(koniec)}${akapity(podpis)}</td></tr>
<tr><td style="background:#1d1e20;padding:20px 32px;font-size:13px;line-height:1.7;color:#8fa39b;">${html(kontakt.firma)}<br>${html(ADRES_FIRMY)}, NIP ${kontakt.nip}<br><a href="${kontakt.telefonHref}" style="color:#ffffff;">${kontakt.telefon}</a> &nbsp; <a href="mailto:${kontakt.email}" style="color:#ffffff;">${kontakt.email}</a></td></tr>
</table>
</td></tr></table>
</body>
</html>`,
  };
}

/** Zmyślone zamówienie do podglądu i wiadomości próbnej. */
export function przyklad(klucz: Klucz, strona: string): { znaczniki: Znaczniki; bloki: Blok[] } {
  const pozycje: Blok = { typ: "pozycje", pozycje: [["Błędy poznawcze", "72,57 zł"]], razem: "72,57 zł", netto: "59,00 zł" };
  const status: Blok = { typ: "przycisk", tekst: "Zobacz zamówienie", href: strona };
  return {
    znaczniki: { imie: "Jan Kowalski", numer: "LD-123", ebook: "Błędy poznawcze" },
    bloki: {
      zamowienie: [pozycje, { typ: "tekst", tresc: "Płatność online dokończysz na stronie zamówienia." }, status] as Blok[],
      ebook: [
        { typ: "tekst", tresc: "E-book jest w załączniku. Możesz go też pobrać tutaj:" },
        { typ: "przycisk", tekst: "Pobierz: Błędy poznawcze", href: strona },
        pozycje,
        { typ: "uwaga", tresc: zgodaEbook("1 sty 2027, 12:00") },
      ] as Blok[],
      platnosc: [pozycje, status],
      "karty-dostep": [
        ...blokiDostepu(strona),
        { typ: "pozycje", pozycje: [["Karty do coachingu", "121,77 zł"]], razem: "121,77 zł", netto: "99,00 zł" },
        { typ: "uwaga", tresc: zgodaEbook("1 sty 2027, 12:00", "dostęp do kart") },
      ] as Blok[],
      "planer-dostep": [
        ...blokiPlanera(strona, strona),
        { typ: "pozycje", pozycje: [["Planer online", "123,00 zł"]], razem: "123,00 zł", netto: "100,00 zł" },
        { typ: "uwaga", tresc: zgodaPlaner("1 sty 2027, 12:00") },
      ] as Blok[],
      "planer-logowanie": blokiLogowania(strona),
      "planer-wnioski": blokiWnioskow("rok 2027, 31 grudnia 2027", ["Rok 2027", "Kwartały 2027", "Miesiące 2027"]),
      karty: blokiKart([
        {
          nazwa: "",
          pola: [
            ["Najważniejszy wniosek i cel", "Za dużo decyzji czeka na mnie."],
            ["Na ile oceniasz swoją gotowość do zmiany, od 1 do 10?", "8 z 10"],
            ["Jaki jest następny krok?", "We wtorek oddaję zespołowi wyceny."],
          ],
          notatki: [["Co w tym roku zadziałało?", "Stałe spotkania w poniedziałki."]],
        },
      ]),
    }[klucz],
  };
}

export type OsobaKart = { nazwa: string; pola: [string, string][]; notatki: [string, string][] };

/** Plan i notatki z kart; przy grupie każda osoba ma własny nagłówek. */
export const blokiKart = (osoby: OsobaKart[]): Blok[] => [
  ...osoby.flatMap((o): Blok[] => [
    ...(o.pola.length ? [{ typ: "wpisy" as const, tytul: o.nazwa ? `${o.nazwa}: plan działania` : "Plan działania", pary: o.pola }] : []),
    ...(o.notatki.length ? [{ typ: "wpisy" as const, tytul: o.nazwa ? `${o.nazwa}: notatki z kart` : "Notatki z kart", pary: o.notatki }] : []),
  ]),
  {
    typ: "uwaga",
    tresc: "Dostajesz ten mail, bo ktoś podał Twój adres w kartach na lukaszdobija.pl. Adres i treść nie zostały zapisane na stronie.",
  },
];

/** Sam spis części: zapiski są prywatne, więc zostają w załączniku, a nie w treści maila. */
export const blokiWnioskow = (zakres: string, czesci: string[]): Blok[] => [
  { typ: "dane", tytul: "W załączniku", pary: [["Zakres", zakres], ["Części", czesci.join(", ")]] },
  { typ: "uwaga", tresc: "Ten mail został wysłany z planera na lukaszdobija.pl, na adres konta. Kopia dokumentu nie została zapisana na stronie." },
];

/** Osobisty link do pełnej wersji kart. */
export const blokiDostepu = (href: string): Blok[] => [
  { typ: "tekst", tresc: "Karty otwierają się w przeglądarce, w telefonie i na komputerze:" },
  { typ: "przycisk", tekst: "Otwórz karty", href },
  { typ: "tekst", tresc: "Zachowaj tę wiadomość. W telefonie możesz dodać karty do ekranu początkowego, wtedy działają też bez internetu." },
];

/** Pierwsze wejście do planera po zakupie. `strona` to adres, pod którym klient loguje się później. */
export const blokiPlanera = (href: string, strona: string): Blok[] => [
  { typ: "tekst", tresc: "Planer otwiera się w przeglądarce, w telefonie i na komputerze:" },
  { typ: "przycisk", tekst: "Otwórz planer", href },
  {
    typ: "tekst",
    tresc: `Ten przycisk działa raz, przez 7 dni. Później wejdź na ${strona}/planer/logowanie i podaj swój adres e-mail, a wyślę nowy link. Hasła nie ma.`,
  },
];

export const blokiLogowania = (href: string): Blok[] => [
  { typ: "przycisk", tekst: "Otwórz planer", href },
  { typ: "uwaga", tresc: "Link działa raz, przez godzinę. Jeśli to nie Ty o niego prosisz, pomiń tę wiadomość. Nikt bez niej nie wejdzie do planera." },
];

/** Planer to usługa cyfrowa: rozpoczęcie przed upływem 14 dni nie odbiera prawa odstąpienia. */
export const zgodaPlaner = (kiedy: string) =>
  `Potwierdzenie z ${kiedy}: dostęp do planera uruchamiam na Twoje życzenie przed upływem 14 dni. Jeśli kupujesz jako osoba prywatna, możesz w tym czasie odstąpić od umowy. Wystarczy odpowiedzieć na tę wiadomość.`;

/** Potwierdzenie wymagane przy treściach cyfrowych; bez niego klient mógłby odstąpić od umowy. */
export const zgodaEbook = (kiedy: string, co = "e-book") =>
  `Potwierdzenie zgody z ${kiedy}: ${co} dostarczam na Twoje życzenie przed upływem 14 dni, dlatego prawo odstąpienia od umowy już nie przysługuje.`;
