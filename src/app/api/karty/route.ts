import { readFile } from "node:fs/promises";
import path from "node:path";

import { z } from "zod";

import { wyslijDoKlienta } from "@/lib/mail";
import { bezOdnosnikow, blokiKart } from "@/lib/wiadomosci";
import { mailDoKlienta } from "@/server/wiadomosci";

import { LOGO, zloz } from "../../../../public/gra2027/druk.js";

/**
 * Podsumowanie sesji z kart na podany adres. Bez logowania i bez zapisu.
 *
 * Każdy może tu wpisać dowolny adres i treść, dlatego są limity, a z wpisów
 * znikają odnośniki. Inaczej formularz nadawałby się do rozsyłania spamu.
 */
const tekst = (maks: number) => z.string().max(maks).transform((t) => bezOdnosnikow(t).trim());
const para = (maks: number) => z.tuple([tekst(500), tekst(maks)]);
const schemat = z.object({
  email: z.string().trim().max(200).pipe(z.email()),
  tryb: z.enum(["solo", "one", "group"]),
  osoby: z
    .array(z.object({ nazwa: tekst(100), pola: z.array(para(5000)).max(10), notatki: z.array(para(5000)).max(80) }))
    .min(1)
    .max(20),
});
const TRYB = { solo: "Autocoaching", one: "Sesja 1:1", group: "Grupa" };

const GODZINA = 3_600_000;
const wyslane = new Map<string, number[]>();

/** Zlicza w pamięci procesu. Ponowne uruchomienie strony zeruje liczniki. */
function wolno(limity: [klucz: string, ile: number, okres: number][]) {
  const teraz = Date.now();
  for (const [k, czasy] of wyslane) if (teraz - czasy[czasy.length - 1] > 24 * GODZINA) wyslane.delete(k);
  const ok = limity.every(([k, ile, okres]) => (wyslane.get(k) ?? []).filter((t) => teraz - t < okres).length < ile);
  if (ok) for (const [k] of limity) wyslane.set(k, [...(wyslane.get(k) ?? []).filter((t) => teraz - t < 24 * GODZINA), teraz]);
  return ok;
}

const plik = (nazwa: string) => readFile(path.join(process.cwd(), "public", "gra2027", nazwa));

async function pdf(dok: Parameters<typeof zloz>[0]) {
  const [opis, f4, f7, logo] = await Promise.all(["druk.json", "druk-400.ttf", "druk-700.ttf", "druk-logo.jpg"].map(plik));
  const blob = zloz(
    dok,
    JSON.parse(opis.toString("utf8")),
    { 400: new Uint8Array(f4), 700: new Uint8Array(f7) },
    { ...LOGO, dane: new Uint8Array(logo) },
  );
  return Buffer.from(await blob.arrayBuffer());
}

const odpowiedz = (status: number, komunikat: string) => Response.json({ komunikat }, { status });

export async function POST(req: Request) {
  // Przeglądarka dodaje ten nagłówek sama, obca strona go nie podrobi.
  const zrodlo = req.headers.get("sec-fetch-site");
  if (zrodlo && zrodlo !== "same-origin") return odpowiedz(403, "Otwórz karty na lukaszdobija.pl.");

  const surowe = await req.text();
  if (surowe.length > 300_000) return odpowiedz(413, "Podsumowanie jest za długie na maila. Pobierz PDF.");
  let json: unknown;
  try {
    json = JSON.parse(surowe);
  } catch {
    return odpowiedz(400, "Nie udało się odczytać podsumowania.");
  }
  const wynik = schemat.safeParse(json);
  if (!wynik.success) {
    return wynik.error.issues[0].path[0] === "email"
      ? odpowiedz(400, "Wpisz poprawny adres e-mail.")
      : odpowiedz(400, "Podsumowanie jest za długie na maila. Pobierz PDF.");
  }

  const { email, tryb, osoby } = wynik.data;
  const ip = req.headers.get("x-forwarded-for")?.split(",")[0].trim() || "nieznany";
  if (
    !wolno([
      [`ip:${ip}`, 6, GODZINA],
      [`do:${email.toLowerCase()}`, 6, 24 * GODZINA],
      ["razem", 100, 24 * GODZINA],
    ])
  ) {
    return odpowiedz(429, "Limit wysyłki został wykorzystany. Pobierz PDF albo spróbuj później.");
  }

  const dzien = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Warsaw" }).format(new Date());
  const meta = `${TRYB[tryb]}, ${dzien.split("-").reverse().join(".")}`;
  const [zalacznik, mail] = await Promise.all([
    pdf({ tytul: "Plan działania", meta, osoby }),
    mailDoKlienta("karty", { imie: "", numer: "" }, blokiKart(osoby)),
  ]);
  const ok = await wyslijDoKlienta({
    ...mail,
    do: email,
    zalaczniki: [{ nazwa: `plan-dzialania-${dzien}.pdf`, tresc: zalacznik }],
  });
  return ok
    ? odpowiedz(200, "Wysłane. Jeśli maila nie widać, sprawdź spam.")
    : odpowiedz(502, "Nie udało się wysłać. Pobierz PDF albo spróbuj za chwilę.");
}
