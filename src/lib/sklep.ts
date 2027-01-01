import "server-only";
import Stripe from "stripe";
import { dokumentyGotowe } from "@/lib/dokumenty";
import { maBaze } from "@/lib/prisma";
import { pobierzUzytkownika } from "@/lib/sesja";

export type Sposob = "zapytanie" | "przelew" | "online";

/**
 * Które sposoby zakupu są włączone.
 *
 * Zapytanie działa zawsze. Zamówienie z obowiązkiem zapłaty wymaga bazy oraz
 * opublikowanego regulaminu (REGULAMIN_URL), a do tego numeru konta albo kluczy
 * Stripe. Brak czegokolwiek po prostu ukrywa daną opcję.
 *
 * Z kluczem testowym płatność online widzi tylko właściciel zalogowany do
 * panelu, także przed publikacją regulaminu. Inaczej każdy mógłby „zapłacić”
 * publiczną kartą testową Stripe i dostać prawdziwego e-booka.
 */
export async function sposoby(): Promise<Sposob[]> {
  const zakupy = maBaze() && Boolean(regulaminUrl());
  const stripeGotowy =
    maBaze() && Boolean(process.env.STRIPE_SECRET_KEY && process.env.STRIPE_WEBHOOK_SECRET);
  const online = stripeGotowy && (trybTestowy() ? Boolean(await pobierzUzytkownika()) : zakupy);
  return [
    ...(online ? (["online"] as const) : []),
    ...(zakupy && process.env.PRZELEW_KONTO ? (["przelew"] as const) : []),
    "zapytanie",
  ];
}

/** Wszystko, co nie jest kluczem produkcyjnym, traktujemy jak test. */
export const trybTestowy = () => !/^(sk|rk)_live_/.test(process.env.STRIPE_SECRET_KEY ?? "");

/** Pusty, dopóki dokumenty w `dokumenty.ts` nie są uzupełnione. */
export const regulaminUrl = () => (dokumentyGotowe && process.env.REGULAMIN_URL) || "";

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
