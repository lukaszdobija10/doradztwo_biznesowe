import "server-only";

import { Prisma } from "@/generated/prisma/client";
import { prisma } from "@/lib/prisma";

/** `year-2027`, `quarter-2027-Q1`, `month-2027-01`, `week-2027-W01`, `day-2027-01-04`. */
const KLUCZ =
  /^(?:profile|year-(\d{4})|quarter-(\d{4})-Q[1-4]|month-(\d{4})-\d\d|week-(\d{4})-W\d\d|day-(\d{4})-\d\d-\d\d)$/;

/** Rok karty (0 dla profilu) albo `null`, gdy klucz jest nieprawidłowy. */
export function rokKarty(klucz: string): number | null {
  const m = KLUCZ.exec(klucz);
  return m && Number(m.slice(1).find(Boolean) ?? 0);
}

type Karta = { rev: number; data: unknown };

/** Adres konta, na który planer wysyła dokumenty. */
export const adresWlasciciela = async (id: string) =>
  (await prisma.uzytkownik.findUnique({ where: { id }, select: { email: true } }))?.email ?? null;

/** Karty z jednego roku. Bez roku: wszystkie, do kopii zapasowej. */
export async function kartyPlanera(wlascicielId: string, rok?: number) {
  const wiersze = await prisma.kartaPlanera.findMany({
    where: { wlascicielId, rok },
    select: { klucz: true, rev: true, dane: true },
  });
  return Object.fromEntries(
    wiersze.map((w): [string, Karta] => [w.klucz, { rev: w.rev, data: JSON.parse(w.dane) }]),
  );
}

/**
 * Zapisuje kartę tylko wtedy, gdy nikt jej nie zmienił od wersji `rev`.
 * W przeciwnym razie oddaje wersję z bazy, a przeglądarka scala obie.
 */
export async function zapiszKarte(
  wlascicielId: string,
  klucz: string,
  rok: number,
  rev: number,
  dane: string,
): Promise<{ rev: number } | ({ conflict: true } & Karta)> {
  const { count } = await prisma.kartaPlanera.updateMany({
    where: { wlascicielId, klucz, rev },
    data: { dane, rev: { increment: 1 } },
  });
  if (count) return { rev: rev + 1 };

  const id = { wlascicielId_klucz: { wlascicielId, klucz } };
  let obecna = await prisma.kartaPlanera.findUnique({ where: id });
  if (!obecna) {
    try {
      await prisma.kartaPlanera.create({ data: { wlascicielId, klucz, rok, dane, rev: rev + 1 } });
      return { rev: rev + 1 };
    } catch (e) {
      // P2002: drugie urządzenie utworzyło tę samą kartę chwilę wcześniej.
      if (!(e instanceof Prisma.PrismaClientKnownRequestError && e.code === "P2002")) throw e;
      obecna = await prisma.kartaPlanera.findUniqueOrThrow({ where: id });
    }
  }
  return { conflict: true, rev: obecna.rev, data: JSON.parse(obecna.dane) };
}
