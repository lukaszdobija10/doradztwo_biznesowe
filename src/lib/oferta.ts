import type { Pytanie } from "@/lib/site";

export const kategorie = [
  { id: "doradztwo", nazwa: "Doradztwo" },
  { id: "szkolenia", nazwa: "Szkolenia" },
  { id: "ebooki", nazwa: "E-booki" },
  { id: "karty", nazwa: "Karty" },
  { id: "planer", nazwa: "Planer" },
  { id: "cyfryzacja", nazwa: "Cyfryzacja" },
] as const;

export type Kategoria = (typeof kategorie)[number]["id"];

export const STAWKI_VAT = [23, 8, 5, 0] as const;

export type Pary = [string, string][];

/** Pełna strona produktu pod /sklep/[slug]. Puste części się nie pokazują. */
export type StronaProduktu = {
  wstep: string;
  dlaKogo: string[];
  lista: { tytul: string; punkty: string[] };
  program?: { tytul: string; wstep: string; moduly: Pytanie[] };
  kroki?: boolean;
  /** `temat` = slug innego produktu, o który pyta formularz. */
  cta: { tytul: string; przycisk: string; temat?: string };
};

/** Produkt w sklepie. Dane są w bazie, edycja w /panel/produkty. */
export type Produkt = {
  slug: string;
  nazwa: string;
  kategoria: Kategoria;
  etykieta: string;
  opis?: string;
  /** Cena netto w złotych. Na stronie główną kwotą jest brutto, liczone z VAT. */
  netto?: number;
  vat: number;
  /** Tekst pokazywany zamiast kwoty. */
  cenaTekst?: string;
  /**
   * Obniżka. Przepisy o cenach wymagają podania najniższej ceny z 30 dni,
   * dlatego obie wartości wpisuje się razem albo wcale. Obie są brutto.
   */
  promocja?: { cenaPrzed: number; najnizsza30: number };
  cechy?: Pary;
  /** `koszyk` = można dodać do koszyka, `link` = przycisk prowadzi dalej. */
  akcja: { typ: "koszyk" } | { typ: "link"; tekst: string; href: string };
  strona?: StronaProduktu;
};

export const doKoszyka = (p: Produkt) => p.akcja.typ === "koszyk" && p.netto !== undefined;

/** Kwota brutto w groszach. */
export const bruttoGr = (nettoGr: number, vat: number) => Math.round((nettoGr * (100 + vat)) / 100);

/** Cena z VAT, zaokrąglona do grosza. */
export const brutto = (p: Produkt) => bruttoGr(Math.round((p.netto ?? 0) * 100), p.vat) / 100;

/** Sumy liczone w groszach, żeby ułamki się nie rozjechały. */
const suma = (kwoty: number[]) => kwoty.reduce((s, k) => s + Math.round(k * 100), 0) / 100;
export const sumaBrutto = (lista: Produkt[]) => suma(lista.map(brutto));
export const sumaNetto = (lista: Produkt[]) => suma(lista.map((p) => p.netto ?? 0));

/** 299 → „299 zł”, 367.77 → „367,77 zł”. */
export const zl = (v: number) =>
  `${v.toLocaleString("pl-PL", {
    minimumFractionDigits: Number.isInteger(v) ? 0 : 2,
    maximumFractionDigits: 2,
  })} zł`;

/**
 * Płatność w koszyku jest tylko dla e-booków, kart i planera. Usługi klient zamawia zapytaniem,
 * bo termin i zakres ustalamy osobno, a konsument może od nich odstąpić.
 */
export const mozeZaplacic = (lista: Pick<Produkt, "kategoria">[]) =>
  lista.every((p) => p.kategoria in CYFROWE);

const CYFROWE: Partial<Record<Kategoria, string>> = {
  ebooki: "e-book",
  karty: "dostęp do kart",
  planer: "dostęp do planera",
};

/** „a”, „a i b”, „a, b i c”. */
export const wyliczenie = (l: string[]) => [l.slice(0, -1).join(", "), ...l.slice(-1)].filter(Boolean).join(" i ");

const nazwyCyfrowych = (lista: Pick<Produkt, "kategoria">[], id = Object.keys(CYFROWE) as Kategoria[]) =>
  id.filter((k) => lista.some((p) => p.kategoria === k)).map((k) => CYFROWE[k]!);

/** Co z koszyka dostarczamy od razu. Pusty tekst = nic. */
export const coCyfrowe = (lista: Pick<Produkt, "kategoria">[]) => wyliczenie(nazwyCyfrowych(lista));

/**
 * Zgoda przy zakupie. E-book i karty to treści cyfrowe, po dostarczeniu nie ma
 * odstąpienia. Planer przechowuje dane klienta, czyli jest usługą cyfrową, a od
 * niej konsument może odstąpić w ciągu 14 dni, więc zgoda tego nie wyłącza.
 */
export function zgodaCyfrowa(lista: Pick<Produkt, "kategoria">[]) {
  const tresci = nazwyCyfrowych(lista, ["ebooki", "karty"]);
  const co = wyliczenie(tresci);
  return [
    co &&
      `Chcę ${co.includes("dostęp") ? "otrzymać" : "dostać"} ${co} przed upływem 14 dni i wiem, że po ${tresci.length > 1 ? "ich" : "jego"} dostarczeniu tracę prawo odstąpienia od umowy.`,
    lista.some((p) => p.kategoria === "planer") &&
      "Chcę otrzymać dostęp do planera od razu, przed upływem 14 dni na odstąpienie od umowy.",
  ]
    .filter(Boolean)
    .join(" ");
}
