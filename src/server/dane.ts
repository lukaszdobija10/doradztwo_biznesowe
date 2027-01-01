import "server-only";

import type { StatusZamowienia } from "@/generated/prisma/enums";
import { najblizsza } from "@/lib/daty";
import { prisma } from "@/lib/prisma";

/**
 * Odczyty panelu.
 *
 * Każda funkcja przyjmuje `wlascicielId` i wstawia go do zapytania — nie ma tu
 * wariantu „pobierz wszystko". Dzięki temu pomyłka w komponencie nie może
 * skończyć się pokazaniem cudzych danych.
 */

export function notatki(wlascicielId: string) {
  return prisma.notatka.findMany({
    where: { wlascicielId },
    orderBy: [{ przypieta: "desc" }, { zmieniona: "desc" }],
  });
}

export function notatka(wlascicielId: string, id: string) {
  // findFirst, nie findUnique — warunek musi objąć właściciela, inaczej cudze
  // id w adresie otwierałoby cudzą notatkę.
  return prisma.notatka.findFirst({ where: { id, wlascicielId } });
}

export async function zadania(wlascicielId: string) {
  const lista = await prisma.zadanie.findMany({
    where: { wlascicielId },
    orderBy: { utworzone: "desc" },
    include: { cel: { select: { id: true, tytul: true } } },
  });
  // MySQL ustawia puste daty na początku, a zadania bez terminu mają być na końcu.
  const klucz = (d: Date | null) => d?.getTime() ?? Infinity;
  return lista.sort((a, b) =>
    a.zrobioneO || b.zrobioneO
      ? (b.zrobioneO?.getTime() ?? Infinity) - (a.zrobioneO?.getTime() ?? Infinity) || 0
      : klucz(a.termin) - klucz(b.termin) || 0,
  );
}

export function aplikacje(wlascicielId: string) {
  return prisma.aplikacja.findMany({
    where: { wlascicielId },
    orderBy: [{ kolejnosc: "asc" }, { nazwa: "asc" }],
  });
}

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

export const cele = (wlascicielId: string) =>
  prisma.cel.findMany({
    where: { wlascicielId },
    orderBy: { utworzony: "desc" },
    include: { kroki: { orderBy: { utworzone: "asc" } } },
  });

export const wpisy = (wlascicielId: string, od: Date, doDnia: Date) =>
  prisma.wpis.findMany({
    where: { wlascicielId, data: { gte: od, lt: doDnia } },
    orderBy: [{ data: "desc" }, { id: "desc" }],
  });

export const staleOplaty = (wlascicielId: string, miesiac: string) =>
  prisma.stalaOplata.findMany({
    where: { wlascicielId },
    orderBy: [{ dzien: "asc" }, { nazwa: "asc" }],
    include: { wpisy: { where: { miesiac }, select: { id: true } } },
  });

export const nawyki = (wlascicielId: string, od: Date) =>
  prisma.nawyk.findMany({
    where: { wlascicielId },
    orderBy: { utworzony: "asc" },
    include: { dni: { where: { data: { gte: od } }, select: { data: true } } },
  });

export const pomiary = (wlascicielId: string) =>
  prisma.pomiar.findMany({
    where: { wlascicielId },
    orderBy: [{ data: "desc" }, { utworzony: "desc" }],
    take: 200,
  });

export const treningi = (wlascicielId: string) =>
  prisma.trening.findMany({
    where: { wlascicielId },
    orderBy: [{ data: "desc" }, { id: "desc" }],
    take: 50,
  });

/** Ważne daty od najbliższej; przy powtarzanych co rok liczy się następna rocznica. */
export async function wazneDaty(wlascicielId: string) {
  const lista = await prisma.waznaData.findMany({ where: { wlascicielId } });
  return lista
    .map((d) => ({ ...d, kiedy: najblizsza(d.data, d.coRok) }))
    .sort((a, b) => a.kiedy.getTime() - b.kiedy.getTime());
}

export const listyDomowe = (wlascicielId: string) =>
  prisma.pozycjaDomowa.findMany({
    where: { wlascicielId },
    orderBy: [{ lista: "asc" }, { utworzona: "asc" }],
  });
