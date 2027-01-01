import "server-only";

import { prisma } from "@/lib/prisma";

export type OpisPliku = { id: number; slug: string; nazwa: string; rozmiar: number; utworzony: Date };

/** Aktualne pliki produktów; przy kilku wersjach liczy się najnowsza. */
export async function plikiProduktow(slugi?: string[]): Promise<OpisPliku[]> {
  const pliki = await prisma.plik.findMany({
    where: { gotowy: true, ...(slugi ? { slug: { in: slugi } } : {}) },
    orderBy: { id: "asc" },
  });
  return [...new Map(pliki.map((p) => [p.slug, p])).values()];
}

/** Treść pliku po kawałku, żeby duży PDF nie zajmował całej pamięci naraz. */
export async function* kawalkiPliku(plikId: number): AsyncGenerator<Uint8Array<ArrayBuffer>> {
  for (let nr = 0; ; nr++) {
    const czesc = await prisma.czescPliku.findUnique({ where: { plikId_nr: { plikId, nr } } });
    if (!czesc) return;
    yield new Uint8Array(czesc.dane);
  }
}

export async function trescPliku(plik: OpisPliku): Promise<Buffer> {
  const kawalki: Uint8Array[] = [];
  for await (const k of kawalkiPliku(plik.id)) kawalki.push(k);
  const tresc = Buffer.concat(kawalki);
  if (tresc.length !== plik.rozmiar) throw new Error(`Plik ${plik.id} jest niekompletny.`);
  return tresc;
}
