"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { wyslijDoMnie } from "@/lib/mail";
import { prisma } from "@/lib/prisma";
import { wymagajUzytkownika } from "@/lib/sesja";
import { adresStrony } from "@/lib/sklep";
import { kontakt } from "@/lib/site";
import { nieznaneZnaczniki, przyklad, WIADOMOSCI, zbudujMail, type Klucz } from "@/lib/wiadomosci";

export type Edytowana = Klucz | "podpis";
export type DaneWiadomosci = { temat: string; wstep: string; zakonczenie: string; podpis: string };
export type WynikWiadomosci = { ok: boolean; komunikat: string; bledy?: Partial<Record<keyof DaneWiadomosci, string>> };

const tekst = (maks: number) =>
  z.string().transform((t) => t.replace(/\r\n/g, "\n").trim()).pipe(z.string().max(maks, `Najwyżej ${maks} znaków.`));
const schemat = z.object({ temat: tekst(200), wstep: tekst(5000), zakonczenie: tekst(5000), podpis: tekst(500) });
const kluczSchemat = z.enum(["zamowienie", "ebook", "platnosc", "karty-dostep", "karty", "planer-dostep", "planer-logowanie", "podpis"]);

function sprawdz(klucz: Edytowana, dane: DaneWiadomosci) {
  const wynik = schemat.safeParse(dane);
  const bledy: WynikWiadomosci["bledy"] = {};
  if (!wynik.success) for (const b of wynik.error.issues) bledy[b.path[0] as keyof DaneWiadomosci] ??= b.message;
  const d = wynik.data ?? dane;
  if (klucz === "podpis") {
    if (!d.podpis.trim()) bledy.podpis ??= "Wpisz podpis.";
  } else {
    if (!d.temat.trim()) bledy.temat ??= "Wpisz temat.";
    if (!d.wstep.trim()) bledy.wstep ??= "Wpisz wstęp.";
    for (const pole of ["temat", "wstep", "zakonczenie"] as const) {
      const [zly] = nieznaneZnaczniki(d[pole], WIADOMOSCI[klucz].znaczniki);
      if (zly) bledy[pole] ??= `Nie znam znacznika {${zly}}.`;
    }
  }
  return { d, bledy, ok: Object.keys(bledy).length === 0 };
}

const ZLE: Omit<WynikWiadomosci, "bledy"> = { ok: false, komunikat: "Sprawdź zaznaczone pola." };

export async function zapiszWiadomosc(k: Edytowana, dane: DaneWiadomosci): Promise<WynikWiadomosci> {
  await wymagajUzytkownika();
  const klucz = kluczSchemat.parse(k);
  const { d, bledy, ok } = sprawdz(klucz, dane);
  if (!ok) return { ...ZLE, bledy };

  const data =
    klucz === "podpis"
      ? { temat: "", wstep: d.podpis, zakonczenie: "" }
      : { temat: d.temat, wstep: d.wstep, zakonczenie: d.zakonczenie };
  await prisma.wiadomosc.upsert({ where: { klucz }, create: { klucz, ...data }, update: data });
  revalidatePath("/panel/wiadomosci", "layout");
  return { ok: true, komunikat: "Zapisane. Następny mail wyjdzie z nową treścią." };
}

export async function przywrocWiadomosc(k: Edytowana) {
  await wymagajUzytkownika();
  await prisma.wiadomosc.deleteMany({ where: { klucz: kluczSchemat.parse(k) } });
  revalidatePath("/panel/wiadomosci", "layout");
}

/** Próbny mail z tym, co jest teraz w formularzu. Zawsze tylko na skrzynkę właściciela. */
export async function wyslijProbna(k: Edytowana, dane: DaneWiadomosci): Promise<WynikWiadomosci> {
  await wymagajUzytkownika();
  const klucz = kluczSchemat.parse(k);
  const { d, bledy, ok } = sprawdz(klucz, dane);
  if (!ok) return { ...ZLE, bledy };

  const wzor = klucz === "podpis" ? "zamowienie" : klucz;
  const strona = adresStrony();
  const m = zbudujMail({ tresc: d, podpis: d.podpis, strona, ...przyklad(wzor, strona) });
  const skrzynka = process.env.KONTAKT_EMAIL || kontakt.email;
  const wyslane = await wyslijDoMnie({ temat: `[Próba] ${m.temat}`, tresc: m.tekst, html: m.html, odpowiedzDo: skrzynka });
  return wyslane
    ? { ok: true, komunikat: `Próbny mail wysłany na ${skrzynka}. Klienci dostaną tę treść dopiero po zapisaniu.` }
    : { ok: false, komunikat: "Nie udało się wysłać. Spróbuj za chwilę." };
}
