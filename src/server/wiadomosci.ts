import "server-only";

import { prisma } from "@/lib/prisma";
import { adresStrony } from "@/lib/sklep";
import { PODPIS_DOMYSLNY, WIADOMOSCI, zbudujMail, type Blok, type Klucz, type Tresc, type Znaczniki } from "@/lib/wiadomosci";

/** Treści z panelu, a gdzie ich nie ma, domyślne. */
export async function tresciWiadomosci() {
  const wiersze = new Map((await prisma.wiadomosc.findMany()).map((w) => [w.klucz, w]));
  return {
    tresc: (klucz: Klucz): Tresc => {
      const w = wiersze.get(klucz);
      return w ? { temat: w.temat, wstep: w.wstep, zakonczenie: w.zakonczenie } : WIADOMOSCI[klucz].domyslna;
    },
    podpis: wiersze.get("podpis")?.wstep ?? PODPIS_DOMYSLNY,
    zmieniona: (klucz: Klucz | "podpis") => wiersze.get(klucz)?.zmieniona,
  };
}

/** Mail do klienta. Problem z odczytem treści nie może zatrzymać wysyłki. */
export async function mailDoKlienta(klucz: Klucz, znaczniki: Znaczniki, bloki: Blok[]) {
  let tresc = WIADOMOSCI[klucz].domyslna;
  let podpis = PODPIS_DOMYSLNY;
  try {
    const t = await tresciWiadomosci();
    tresc = t.tresc(klucz);
    podpis = t.podpis;
  } catch (e) {
    console.error(`Wiadomość „${klucz}”: używam treści domyślnej.`, e);
  }
  const m = zbudujMail({ tresc, podpis, znaczniki, bloki, strona: adresStrony() });
  return { temat: m.temat, tresc: m.tekst, html: m.html };
}
