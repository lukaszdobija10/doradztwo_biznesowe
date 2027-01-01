import "server-only";

import type { StatusZamowienia } from "@/generated/prisma/enums";
import { prisma } from "@/lib/prisma";

/** Zamówienia, przy których coś trzeba zrobić: nowe zapytania i opłacone. */
export const doObslugi = () =>
  prisma.zamowienie.count({ where: { status: { in: ["NOWE", "OPLACONE"] } } });

/**
 * Zamówienia należą do firmy, nie do osoby, więc nie mają filtra właściciela.
 * Dostęp pilnuje lista PANEL_EMAILS.
 */
export const zamowienia = (status?: StatusZamowienia) =>
  prisma.zamowienie.findMany({
    where: status ? { status } : {},
    orderBy: { utworzone: "desc" },
    take: 200,
    include: { pozycje: { select: { nazwa: true } } },
  });

export const zamowienie = (id: number) =>
  prisma.zamowienie.findUnique({ where: { id }, include: { pozycje: true } });

/** Suma wpłat za zamówienia w podanym okresie, w groszach. */
export async function wplatyZeSklepu(od: Date, doDnia: Date) {
  const { _sum, _count } = await prisma.zamowienie.aggregate({
    where: { oplaconeO: { gte: od, lt: doDnia } },
    _sum: { bruttoGr: true },
    _count: true,
  });
  return { suma: _sum.bruttoGr ?? 0, ile: _count };
}

/** Wszystkie produkty, także ukryte, w kolejności ze sklepu. */
export const wszystkieProdukty = () =>
  prisma.produkt.findMany({ orderBy: [{ kolejnosc: "asc" }, { id: "asc" }] });

export const produkt = (id: number) => prisma.produkt.findUnique({ where: { id } });
