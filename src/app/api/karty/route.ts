import { z } from "zod";

import { GODZINA, wolno } from "@/lib/limit";
import { wyslijDoKlienta } from "@/lib/mail";
import { bezOdnosnikow, blokiKart } from "@/lib/wiadomosci";
import { zlozPdf } from "@/server/pdf";
import { mailDoKlienta } from "@/server/wiadomosci";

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
    zlozPdf({ tytul: "Plan działania", meta, osoby }),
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
