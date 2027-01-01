import "server-only";
import Stripe from "stripe";
import { maBaze } from "@/lib/prisma";

export type Sposob = "zapytanie" | "przelew" | "online";

/**
 * Które sposoby zakupu są włączone.
 *
 * Zapytanie działa zawsze. Zamówienie z obowiązkiem zapłaty wymaga bazy oraz
 * opublikowanego regulaminu (REGULAMIN_URL), a do tego numeru konta albo kluczy
 * Stripe. Brak czegokolwiek po prostu ukrywa daną opcję.
 */
export function sposoby(): Sposob[] {
  const zakupy = maBaze() && Boolean(process.env.REGULAMIN_URL);
  return [
    ...(zakupy && process.env.STRIPE_SECRET_KEY && process.env.STRIPE_WEBHOOK_SECRET
      ? (["online"] as const)
      : []),
    ...(zakupy && process.env.PRZELEW_KONTO ? (["przelew"] as const) : []),
    "zapytanie",
  ];
}

export const regulaminUrl = () => process.env.REGULAMIN_URL || "";

export const numerZamowienia = (id: number) => `LD-${id}`;

export function daneDoPrzelewu(id: number) {
  return {
    konto: process.env.PRZELEW_KONTO ?? "",
    odbiorca: process.env.PRZELEW_ODBIORCA || "Doradztwo Biznesowe Łukasz Dobija",
    tytul: `Zamówienie ${numerZamowienia(id)}`,
  };
}

export const adresStrony = () =>
  (process.env.SITE_URL || "http://localhost:3410").replace(/\/$/, "");

const g = globalThis as unknown as { ldStripe?: Stripe };

export function stripe(): Stripe {
  const klucz = process.env.STRIPE_SECRET_KEY;
  if (!klucz) throw new Error("Brak STRIPE_SECRET_KEY: płatności online są wyłączone.");
  return (g.ldStripe ??= new Stripe(klucz));
}
