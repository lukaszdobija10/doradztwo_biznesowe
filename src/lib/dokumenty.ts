/**
 * Regulamin i polityka prywatności.
 *
 * Dopóki brakuje którejś wartości, strony dokumentów widzi tylko właściciel
 * zalogowany do panelu, a stopka, mapa strony i koszyk do nich nie prowadzą.
 * Treść: `src/content/regulamin.ts` i `src/content/prywatnosc.ts`.
 */
const dane: Record<"adres" | "obowiazujeOd", string | null> = {
  /** Adres działalności, taki jak w CEIDG. */
  adres: "ul. Bielska 149/2, 43-100 Tychy",
  /** Data, np. „15 stycznia 2027 r.” */
  obowiazujeOd: null,
};

export const dokumentyGotowe = Object.values(dane).every(Boolean);

/** Brakująca wartość jest w treści widoczna jako `[uzupełnij: …]`. */
export const ADRES_FIRMY = dane.adres ?? "[uzupełnij: adres firmy]";
export const OBOWIAZUJE_OD = dane.obowiazujeOd ?? "[uzupełnij: data]";

export type Dokument = {
  tytul: string;
  opis: string;
  sekcje: {
    tytul: string;
    wstep?: string;
    /** Numerowane punkty, na które można się powołać. */
    punkty?: string[];
    lista?: string[];
    tabela?: { naglowki: string[]; wiersze: string[][] };
    dalej?: string[];
  }[];
};
