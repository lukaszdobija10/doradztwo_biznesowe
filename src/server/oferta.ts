import "server-only";

import { cache } from "react";

import type { Produkt as Wiersz } from "@/generated/prisma/client";
import { doKoszyka, kategorie, type Kategoria, type Pary, type Produkt, type StronaProduktu } from "@/lib/oferta";
import { prisma } from "@/lib/prisma";

/** Nasze własne kolumny tekstowe z JSON-em; zapisuje je tylko panel. */
export function zJson<T>(tekst: string | null): T | undefined {
  if (!tekst) return undefined;
  try {
    return JSON.parse(tekst) as T;
  } catch {
    return undefined;
  }
}

const ID_KATEGORII = kategorie.map((k) => k.id) as string[];

export function zWiersza(w: Wiersz): Produkt {
  return {
    slug: w.slug,
    nazwa: w.nazwa,
    kategoria: (ID_KATEGORII.includes(w.kategoria) ? w.kategoria : "doradztwo") as Kategoria,
    etykieta: w.etykieta,
    opis: w.opis ?? undefined,
    netto: w.nettoGr === null ? undefined : w.nettoGr / 100,
    vat: w.vat,
    cenaTekst: w.cenaTekst ?? undefined,
    promocja:
      w.cenaPrzedGr !== null && w.najnizsza30Gr !== null
        ? { cenaPrzed: w.cenaPrzedGr / 100, najnizsza30: w.najnizsza30Gr / 100 }
        : undefined,
    cechy: zJson<Pary>(w.cechy),
    akcja:
      w.akcja === "koszyk"
        ? { typ: "koszyk" }
        : {
            typ: "link",
            tekst: w.przyciskTekst ?? "Zapytaj",
            href: (w.akcja === "link" && w.przyciskAdres) || `/kontakt?temat=${w.slug}`,
          },
    strona: zJson<StronaProduktu>(w.strona),
  };
}

// Gdy baza na chwilę nie odpowiada, sklep pokazuje ostatnio odczytaną ofertę.
const g = globalThis as unknown as { ldOferta?: Produkt[] };

/**
 * Widoczne produkty w kolejności z panelu. Strony, które z tego korzystają,
 * wywołują wcześniej `connection()`, żeby zmiana w panelu była widoczna od razu
 * i żeby budowanie strony nie wymagało bazy.
 */
export const oferta = cache(async (): Promise<Produkt[]> => {
  try {
    const wiersze = await prisma.produkt.findMany({
      where: { widoczny: true },
      orderBy: [{ kolejnosc: "asc" }, { id: "asc" }],
    });
    g.ldOferta = wiersze.map(zWiersza);
  } catch (e) {
    console.error("Oferta: nie udało się odczytać produktów z bazy.", e);
  }
  return g.ldOferta ?? [];
});

export const znajdzProdukt = async (slug: string) => (await oferta()).find((p) => p.slug === slug);

/** Produkty z listy slugów „a,b,c” wysłanej przez koszyk, bez powtórzeń. */
export async function produktyZListy(slugi: string, tylkoDoKoszyka = false) {
  const wybrane = new Set(slugi.split(","));
  return (await oferta()).filter((p) => wybrane.has(p.slug) && (!tylkoDoKoszyka || doKoszyka(p)));
}
