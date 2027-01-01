"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

import { naGrosze } from "@/lib/kwoty";
import { bruttoGr, kategorie, STAWKI_VAT, type Kategoria, type StronaProduktu } from "@/lib/oferta";
import { prisma } from "@/lib/prisma";
import { wymagajUzytkownika } from "@/lib/sesja";

export type WynikZapisu = { ok: boolean; bledy: Record<string, string> };

const odswiez = () => revalidatePath("/panel", "layout");

const tekst = (ile: number) => z.string().trim().max(ile, `Za długie, limit to ${ile} znaków.`);
const wymagany = (ile: number, komunikat: string) => tekst(ile).min(1, komunikat);
const linie = (ile: number) =>
  tekst(5000).transform((v) => v.split("\n").map((l) => l.trim()).filter(Boolean).slice(0, ile));
const kwota = z
  .string()
  .trim()
  .transform((v, ctx) => {
    if (!v) return null;
    const gr = naGrosze(v);
    if (gr === null) ctx.addIssue({ code: "custom", message: "Podaj kwotę, np. 99 albo 99,50." });
    return gr;
  });
/** Listy par z pól powtarzanych; wiersz musi mieć obie części. */
const pary = (ile: number, a: number, b: number) =>
  z
    .array(z.tuple([tekst(a), tekst(b)]))
    .transform((w) => w.filter(([x, y]) => x || y))
    .refine((w) => w.length <= ile, `Najwyżej ${ile}.`)
    .refine((w) => w.every(([x, y]) => x && y), "Uzupełnij obie części w każdym wierszu.");

const schemat = z
  .object({
    nazwa: wymagany(120, "Podaj nazwę."),
    kategoria: z.enum(kategorie.map((k) => k.id) as [Kategoria, ...Kategoria[]], "Wybierz kategorię."),
    etykieta: tekst(60),
    opis: tekst(600),
    netto: kwota,
    vat: z.coerce.number().refine((v) => (STAWKI_VAT as readonly number[]).includes(v), "Wybierz stawkę."),
    cenaTekst: tekst(60),
    cenaPrzed: kwota,
    najnizsza30: kwota,
    akcja: z.enum(["koszyk", "kontakt", "link"], "Wybierz działanie przycisku."),
    przyciskTekst: tekst(40),
    przyciskAdres: tekst(500),
    cechy: pary(8, 60, 120),
    maStrone: z.boolean(),
    wstep: tekst(2000),
    dlaKogo: linie(12),
    listaTytul: tekst(120),
    listaPunkty: linie(30),
    programTytul: tekst(120),
    programWstep: tekst(600),
    moduly: pary(40, 200, 2000),
    kroki: z.boolean(),
    ctaTytul: tekst(160),
    ctaPrzycisk: tekst(60),
    ctaTemat: tekst(100),
    widoczny: z.boolean(),
  })
  .superRefine((d, ctx) => {
    const blad = (pole: string, message: string) => ctx.addIssue({ code: "custom", path: [pole], message });
    if (d.akcja === "koszyk" && d.netto === null) blad("netto", "Produkt z koszykiem musi mieć cenę.");
    if (d.akcja === "link") {
      if (!d.przyciskTekst) blad("przyciskTekst", "Podaj napis na przycisku.");
      if (!/^(\/(?![/\\])|https:\/\/)\S*$/.test(d.przyciskAdres))
        blad("przyciskAdres", "Podaj adres od https:// albo od ukośnika, np. /kontakt.");
    }
    if ((d.cenaPrzed === null) !== (d.najnizsza30 === null))
      blad(d.cenaPrzed === null ? "cenaPrzed" : "najnizsza30", "Przy obniżce podaj obie kwoty.");
    if (d.cenaPrzed !== null && (d.netto === null || d.cenaPrzed <= bruttoGr(d.netto, d.vat)))
      blad("cenaPrzed", "Musi być wyższa niż obecna cena z VAT.");
    if (d.maStrone && !d.wstep) blad("wstep", "Strona produktu potrzebuje wstępu.");
    if (d.listaPunkty.length && !d.listaTytul) blad("listaTytul", "Podaj nagłówek listy.");
    if (d.moduly.length && !d.programTytul) blad("programTytul", "Podaj nagłówek programu.");
  });

/** „Szkolenie: sprzedaż” → „szkolenie-sprzedaz”. */
function naSlug(nazwa: string) {
  return (
    nazwa
      .toLowerCase()
      .replaceAll("ł", "l")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .replace(/[^a-z0-9]+/g, "-")
      .replace(/^-+|-+$/g, "")
      .slice(0, 80) || "produkt"
  );
}

async function wolnySlug(nazwa: string) {
  const baza = naSlug(nazwa);
  const where = { slug: { startsWith: baza } };
  // Plik zostaje po usuniętym produkcie, więc jego adres też jest zajęty.
  const zajete = new Set(
    [
      ...(await prisma.produkt.findMany({ where, select: { slug: true } })),
      ...(await prisma.plik.findMany({ where, select: { slug: true } })),
    ].map((p) => p.slug),
  );
  if (!zajete.has(baza)) return baza;
  let nr = 2;
  while (zajete.has(`${baza}-${nr}`)) nr++;
  return `${baza}-${nr}`;
}

export async function zapiszProdukt(id: number | null, form: FormData): Promise<WynikZapisu> {
  await wymagajUzytkownika();

  const pole = (n: string) => String(form.get(n) ?? "");
  const wiersze = (n: string) => {
    const b = form.getAll(`${n}-b`);
    return form.getAll(`${n}-a`).map((a, i) => [String(a), String(b[i] ?? "")]);
  };
  const wynik = schemat.safeParse({
    ...Object.fromEntries(Object.keys(schemat.shape).map((n) => [n, pole(n)])),
    cechy: wiersze("cechy"),
    moduly: wiersze("moduly"),
    maStrone: pole("maStrone") === "tak",
    kroki: pole("kroki") === "tak",
    widoczny: pole("widoczny") === "tak",
  });
  if (!wynik.success) {
    const bledy: Record<string, string> = {};
    for (const b of wynik.error.issues) bledy[String(b.path[0])] ??= b.message;
    return { ok: false, bledy };
  }

  const d = wynik.data;
  const strona: StronaProduktu | null = d.maStrone
    ? {
        wstep: d.wstep,
        dlaKogo: d.dlaKogo,
        lista: { tytul: d.listaTytul, punkty: d.listaPunkty },
        program: d.moduly.length
          ? {
              tytul: d.programTytul,
              wstep: d.programWstep,
              moduly: d.moduly.map(([pytanie, odpowiedz]) => ({ pytanie, odpowiedz })),
            }
          : undefined,
        kroki: d.kroki || undefined,
        cta: {
          tytul: d.ctaTytul || "Masz pytania?",
          przycisk: d.ctaPrzycisk || "Napisz do mnie",
          temat: d.ctaTemat || undefined,
        },
      }
    : null;
  const data = {
    nazwa: d.nazwa,
    kategoria: d.kategoria,
    etykieta: d.etykieta || kategorie.find((k) => k.id === d.kategoria)!.nazwa,
    opis: d.opis || null,
    nettoGr: d.netto,
    vat: d.vat,
    cenaTekst: d.cenaTekst || null,
    cenaPrzedGr: d.cenaPrzed,
    najnizsza30Gr: d.najnizsza30,
    akcja: d.akcja,
    przyciskTekst: d.akcja === "koszyk" ? null : d.przyciskTekst || null,
    przyciskAdres: d.akcja === "link" ? d.przyciskAdres : null,
    cechy: d.cechy.length ? JSON.stringify(d.cechy) : null,
    strona: strona && JSON.stringify(strona),
    widoczny: d.widoczny,
  };

  let nowy: number;
  try {
    if (id !== null) {
      const { count } = await prisma.produkt.updateMany({ where: { id }, data });
      odswiez();
      return count
        ? { ok: true, bledy: {} }
        : { ok: false, bledy: { ogolny: "Tego produktu już nie ma. Ktoś go usunął." } };
    }
    const { _max } = await prisma.produkt.aggregate({ _max: { kolejnosc: true } });
    const produkt = await prisma.produkt.create({
      data: { ...data, slug: await wolnySlug(d.nazwa), kolejnosc: (_max.kolejnosc ?? 0) + 1 },
    });
    nowy = produkt.id;
  } catch (e) {
    console.error("Produkt nie został zapisany.", e);
    return { ok: false, bledy: { ogolny: "Nie udało się zapisać. Spróbuj jeszcze raz za chwilę." } };
  }
  odswiez();
  redirect(`/panel/produkty/${nowy}?dodano=1`);
}

export async function pokazProdukt(id: number, widoczny: boolean) {
  await wymagajUzytkownika();
  await prisma.produkt.updateMany({ where: { id }, data: { widoczny } });
  odswiez();
}

/** Zamienia produkt miejscami z sąsiadem i numeruje listę od nowa. */
export async function przesunProdukt(id: number, o: -1 | 1) {
  await wymagajUzytkownika();
  const lista = (
    await prisma.produkt.findMany({ orderBy: [{ kolejnosc: "asc" }, { id: "asc" }], select: { id: true } })
  ).map((p) => p.id);
  const z = lista.indexOf(id);
  const na = z + (o < 0 ? -1 : 1);
  if (z < 0 || na < 0 || na >= lista.length) return;
  [lista[z], lista[na]] = [lista[na], lista[z]];
  await prisma.$transaction(
    lista.map((produkt, i) => prisma.produkt.updateMany({ where: { id: produkt }, data: { kolejnosc: i + 1 } })),
  );
  odswiez();
}

/** Złożone zamówienia mają własną kopię nazwy i ceny, więc zostają bez zmian. */
export async function usunProdukt(id: number) {
  await wymagajUzytkownika();
  await prisma.produkt.deleteMany({ where: { id } });
  odswiez();
  redirect("/panel/produkty");
}
