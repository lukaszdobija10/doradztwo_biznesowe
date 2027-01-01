import { z } from "zod";

import { GODZINA, wolno } from "@/lib/limit";
import { wyslijDoKlienta } from "@/lib/mail";
import { maBaze } from "@/lib/prisma";
import { blokiWnioskow } from "@/lib/wiadomosci";
import { ktoWPlanerze } from "@/server/klient";
import { zlozPdf } from "@/server/pdf";
import { adresWlasciciela } from "@/server/planer";
import { mailDoKlienta } from "@/server/wiadomosci";

/**
 * Dokumentacja wniosków z planera jako PDF na e-mail. Idzie wyłącznie na adres
 * konta, więc prywatne zapiski nie trafią do kogoś innego przez literówkę,
 * a formularz nie nadaje się do rozsyłania spamu. Treść nie jest nigdzie zapisywana.
 */
const LIMIT = 3_000_000;
const pola = z.array(z.tuple([z.string().max(500), z.string().max(20_000)])).max(200);
const schemat = z.object({
  meta: z.string().max(100),
  osoby: z
    .array(
      z.object({
        nazwa: z.string().max(100),
        pola,
        rozdzialy: z.array(z.object({ tytul: z.string().max(200), pola })).max(400),
      }),
    )
    .min(1)
    .max(100),
});

const odpowiedz = (status: number, komunikat: string) =>
  Response.json({ komunikat }, { status, headers: { "Cache-Control": "private, no-store" } });

export async function POST(req: Request) {
  const kto = maBaze() ? await ktoWPlanerze() : null;
  if (!kto) return odpowiedz(401, "Zaloguj się ponownie.");

  const zrodlo = req.headers.get("sec-fetch-site");
  if (zrodlo && zrodlo !== "same-origin") return odpowiedz(403, "Otwórz planer na lukaszdobija.pl.");

  const zaDlugie = "Dokument jest za długi na maila. Wybierz jeden rok albo pobierz PDF.";
  if (Number(req.headers.get("content-length")) > LIMIT) return odpowiedz(413, zaDlugie);
  const surowe = await req.text();
  if (surowe.length > LIMIT) return odpowiedz(413, zaDlugie);

  let json: unknown = null;
  try {
    json = JSON.parse(surowe);
  } catch {}
  const wynik = schemat.safeParse(json);
  if (!wynik.success) return odpowiedz(400, "Nie udało się przygotować dokumentu. Pobierz PDF.");

  const adres = await adresWlasciciela(kto.id);
  if (!adres) return odpowiedz(400, "Twoje konto nie ma adresu e-mail. Pobierz PDF.");
  if (!wolno([[`wnioski:${kto.id}`, 5, GODZINA], ["wnioski-razem", 100, 24 * GODZINA]])) {
    return odpowiedz(429, "Limit wysyłki został wykorzystany. Pobierz PDF albo spróbuj za godzinę.");
  }

  const { meta, osoby } = wynik.data;
  const dzien = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Warsaw" }).format(new Date());
  const [zalacznik, mail] = await Promise.all([
    zlozPdf({ tytul: "Wnioski i myśli", meta, osoby: osoby.map((o) => ({ ...o, notatki: [] })) }),
    mailDoKlienta("planer-wnioski", { imie: "", numer: "" }, blokiWnioskow(meta, osoby.map((o) => o.nazwa))),
  ]);
  const ok = await wyslijDoKlienta({ ...mail, do: adres, zalaczniki: [{ nazwa: `wnioski-${dzien}.pdf`, tresc: zalacznik }] });
  return ok
    ? odpowiedz(200, `Wysłano na ${adres}. Jeśli maila nie widać, sprawdź spam.`)
    : odpowiedz(502, "Nie udało się wysłać. Pobierz PDF albo spróbuj za chwilę.");
}
