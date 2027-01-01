/**
 * Daty w panelu liczymy według czasu w Polsce, także gdy serwer działa w UTC.
 * Same dni (bez godziny) są zapisane jako północ UTC.
 */
const STREFA = "Europe/Warsaw";
const DOBA = 86_400_000;

const format = (opcje: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("pl-PL", { timeZone: STREFA, ...opcje });

const DZIEN = format({ day: "numeric", month: "long", year: "numeric" });
const KROTKO = format({ day: "numeric", month: "short" });
const CHWILA = format({ day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
const MIESIAC = format({ month: "long", year: "numeric" });
const TYGODNIA = format({ weekday: "short" });
const ISO = new Intl.DateTimeFormat("sv-SE", { timeZone: STREFA });

export const dzien = (data: Date) => DZIEN.format(data);
export const krotko = (data: Date) => KROTKO.format(data);
export const chwila = (data: Date) => CHWILA.format(data);
export const dzienTygodnia = (data: Date) => TYGODNIA.format(data);

/** „2027-01-31”, do pól daty. */
export const iso = (data: Date) => ISO.format(data);

export const zIso = (wartosc: string) => new Date(`${wartosc}T00:00:00Z`);

/** Dzisiejszy dzień w Polsce. */
export const dzis = () => zIso(iso(new Date()));

export const plusDni = (data: Date, ile: number) => new Date(data.getTime() + ile * DOBA);

/** Ile dni od dziś; ujemne, gdy termin minął. */
export const zaIleDni = (data: Date) =>
  Math.round((zIso(iso(data)).getTime() - dzis().getTime()) / DOBA);

/** Etykieta terminu: „dziś”, „jutro”, „wczoraj” albo data. */
export function termin(data: Date): string {
  const roznica = zaIleDni(data);
  if (roznica === 0) return "dziś";
  if (roznica === 1) return "jutro";
  if (roznica === -1) return "wczoraj";
  return krotko(data);
}

/** Czy termin już minął (dzisiejszy jeszcze nie). */
export const zalegle = (data: Date) => zaIleDni(data) < 0;

/** „2027-01” → granice miesiąca i sąsiednie miesiące. */
export function miesiac(wartosc?: string) {
  const klucz = /^20\d\d-(0[1-9]|1[0-2])$/.test(wartosc ?? "") ? wartosc! : iso(new Date()).slice(0, 7);
  const [rok, nr] = klucz.split("-").map(Number);
  const od = new Date(Date.UTC(rok, nr - 1, 1));
  const przesun = (o: number) => new Date(Date.UTC(rok, nr - 1 + o, 1)).toISOString().slice(0, 7);
  return {
    klucz,
    od,
    do: new Date(Date.UTC(rok, nr, 1)),
    poprzedni: przesun(-1),
    nastepny: przesun(1),
    nazwa: MIESIAC.format(od),
    dni: new Date(Date.UTC(rok, nr, 0)).getUTCDate(),
  };
}

/** Najbliższe wystąpienie daty powtarzanej co rok. 29 lutego wypada wtedy 1 marca. */
export function najblizsza(data: Date, coRok: boolean): Date {
  if (!coRok) return data;
  const teraz = dzis();
  const wRoku = (r: number) => new Date(Date.UTC(r, data.getUTCMonth(), data.getUTCDate()));
  const wTym = wRoku(teraz.getUTCFullYear());
  return wTym < teraz ? wRoku(teraz.getUTCFullYear() + 1) : wTym;
}
