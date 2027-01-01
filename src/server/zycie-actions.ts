"use server";

import { revalidatePath } from "next/cache";
import { z } from "zod";

import { dzis, miesiac, zIso } from "@/lib/daty";
import { naGrosze } from "@/lib/kwoty";
import { prisma } from "@/lib/prisma";
import { wymagajUzytkownika } from "@/lib/sesja";

/**
 * Zapisy obszarów życia: cele, finanse, zdrowie, dom.
 *
 * Każda akcja sprawdza sesję i filtruje po właścicielu. Błędne dane nic nie
 * zapisują; przeglądarka pilnuje pól wymaganych wcześniej.
 */

const tekst = (max: number) => z.string().trim().min(1).max(max);
const opcja = (max: number) =>
  z.string().trim().max(max).transform((v) => v || null);
const data = z
  .string()
  .regex(/^\d{4}-\d{2}-\d{2}$/)
  .transform(zIso)
  .refine((d) => !Number.isNaN(d.getTime()));
const dataOpcja = z.union([z.literal("").transform(() => null), data]);
const kwota = z.string().transform((v, ctx) => {
  const grosze = naGrosze(v);
  if (grosze === null) ctx.addIssue({ code: "custom", message: "Zła kwota" });
  return grosze ?? 0;
});

async function odczytaj<T extends z.ZodType>(schemat: T, form: FormData) {
  const uzytkownik = await wymagajUzytkownika();
  const wynik = schemat.safeParse(Object.fromEntries(form));
  return { id: uzytkownik.id, dane: wynik.success ? (wynik.data as z.output<T>) : null };
}

const odswiez = () => revalidatePath("/panel", "layout");

// ---------------------------------------------------------------------- Cele

const schematCelu = z.object({ tytul: tekst(200), opis: opcja(5000), termin: dataOpcja });

export async function dodajCel(form: FormData) {
  const { id, dane } = await odczytaj(schematCelu, form);
  if (!dane) return;
  await prisma.cel.create({ data: { ...dane, wlascicielId: id } });
  odswiez();
}

export async function przelaczCel(celId: string, osiagniety: boolean) {
  const { id } = await wymagajUzytkownika();
  await prisma.cel.updateMany({
    where: { id: celId, wlascicielId: id },
    data: { osiagnietyO: osiagniety ? new Date() : null },
  });
  odswiez();
}

export async function usunCel(celId: string) {
  const { id } = await wymagajUzytkownika();
  await prisma.cel.deleteMany({ where: { id: celId, wlascicielId: id } });
  odswiez();
}

// ------------------------------------------------------------------- Finanse

const schematWpisu = z.object({
  typ: z.enum(["PRZYCHOD", "WYDATEK"]),
  kwotaGr: kwota,
  kategoria: tekst(60),
  opis: opcja(200),
  data,
});

export async function dodajWpis(form: FormData) {
  const { id, dane } = await odczytaj(schematWpisu, form);
  if (!dane) return;
  await prisma.wpis.create({ data: { ...dane, wlascicielId: id } });
  odswiez();
}

export async function usunWpis(wpisId: string) {
  const { id } = await wymagajUzytkownika();
  await prisma.wpis.deleteMany({ where: { id: wpisId, wlascicielId: id } });
  odswiez();
}

const schematStalej = z.object({
  nazwa: tekst(100),
  kwotaGr: kwota,
  kategoria: tekst(60),
  dzien: z.coerce.number().int().min(1).max(31),
});

export async function dodajStala(form: FormData) {
  const { id, dane } = await odczytaj(schematStalej, form);
  if (!dane) return;
  await prisma.stalaOplata.create({ data: { ...dane, wlascicielId: id } });
  odswiez();
}

/** Odhaczenie stałej opłaty tworzy wydatek w danym miesiącu, cofnięcie go usuwa. */
export async function przelaczStala(stalaId: string, klucz: string, zaplacona: boolean) {
  const { id } = await wymagajUzytkownika();
  const stala = await prisma.stalaOplata.findFirst({ where: { id: stalaId, wlascicielId: id } });
  const m = miesiac(klucz);
  if (!stala || m.klucz !== klucz) return;

  if (!zaplacona) {
    await prisma.wpis.deleteMany({ where: { stalaId, miesiac: klucz, wlascicielId: id } });
  } else {
    const dzien = String(Math.min(stala.dzien, m.dni)).padStart(2, "0");
    await prisma.wpis.upsert({
      where: { stalaId_miesiac: { stalaId, miesiac: klucz } },
      update: {},
      create: {
        typ: "WYDATEK",
        kwotaGr: stala.kwotaGr,
        kategoria: stala.kategoria,
        opis: stala.nazwa,
        data: zIso(`${klucz}-${dzien}`),
        stalaId,
        miesiac: klucz,
        wlascicielId: id,
      },
    });
  }
  odswiez();
}

export async function usunStala(stalaId: string) {
  const { id } = await wymagajUzytkownika();
  await prisma.stalaOplata.deleteMany({ where: { id: stalaId, wlascicielId: id } });
  odswiez();
}

// ------------------------------------------------------------------- Zdrowie

export async function dodajNawyk(form: FormData) {
  const { id, dane } = await odczytaj(z.object({ nazwa: tekst(100) }), form);
  if (!dane) return;
  await prisma.nawyk.create({ data: { ...dane, wlascicielId: id } });
  odswiez();
}

export async function przelaczNawyk(nawykId: string, dzien: string, zrobiony: boolean) {
  const { id } = await wymagajUzytkownika();
  const kiedy = data.safeParse(dzien);
  const nawyk = await prisma.nawyk.findFirst({ where: { id: nawykId, wlascicielId: id } });
  if (!nawyk || !kiedy.success || kiedy.data > dzis()) return;

  const klucz = { nawykId, data: kiedy.data };
  if (zrobiony) {
    await prisma.dzienNawyku.upsert({ where: { nawykId_data: klucz }, update: {}, create: klucz });
  } else {
    await prisma.dzienNawyku.deleteMany({ where: klucz });
  }
  odswiez();
}

export async function usunNawyk(nawykId: string) {
  const { id } = await wymagajUzytkownika();
  await prisma.nawyk.deleteMany({ where: { id: nawykId, wlascicielId: id } });
  odswiez();
}

const schematPomiaru = z.object({
  rodzaj: tekst(60),
  wartosc: z
    .string()
    .transform((v) => v.trim().replace(",", "."))
    .refine((v) => /^-?\d{1,7}(\.\d{1,2})?$/.test(v)),
  jednostka: tekst(20),
  data,
});

export async function dodajPomiar(form: FormData) {
  const { id, dane } = await odczytaj(schematPomiaru, form);
  if (!dane) return;
  await prisma.pomiar.create({ data: { ...dane, wlascicielId: id } });
  odswiez();
}

export async function usunPomiar(pomiarId: string) {
  const { id } = await wymagajUzytkownika();
  await prisma.pomiar.deleteMany({ where: { id: pomiarId, wlascicielId: id } });
  odswiez();
}

const schematTreningu = z.object({
  rodzaj: tekst(60),
  minuty: z.coerce.number().int().min(1).max(1440),
  notatka: opcja(300),
  data,
});

export async function dodajTrening(form: FormData) {
  const { id, dane } = await odczytaj(schematTreningu, form);
  if (!dane) return;
  await prisma.trening.create({ data: { ...dane, wlascicielId: id } });
  odswiez();
}

export async function usunTrening(treningId: string) {
  const { id } = await wymagajUzytkownika();
  await prisma.trening.deleteMany({ where: { id: treningId, wlascicielId: id } });
  odswiez();
}

// ----------------------------------------------------------------------- Dom

const schematDaty = z.object({
  nazwa: tekst(200),
  rodzaj: z.enum(["URODZINY", "OPLATA", "DOKUMENT", "INNE"]),
  data,
  coRok: z
    .literal("tak")
    .optional()
    .transform((v) => v === "tak"),
});

export async function dodajDate(form: FormData) {
  const { id, dane } = await odczytaj(schematDaty, form);
  if (!dane) return;
  await prisma.waznaData.create({ data: { ...dane, wlascicielId: id } });
  odswiez();
}

export async function usunDate(dataId: string) {
  const { id } = await wymagajUzytkownika();
  await prisma.waznaData.deleteMany({ where: { id: dataId, wlascicielId: id } });
  odswiez();
}

export async function dodajPozycje(form: FormData) {
  const { id, dane } = await odczytaj(z.object({ lista: tekst(60), tresc: tekst(200) }), form);
  if (!dane) return;
  await prisma.pozycjaDomowa.create({ data: { ...dane, wlascicielId: id } });
  odswiez();
}

export async function przelaczPozycje(pozycjaId: string, zrobiona: boolean) {
  const { id } = await wymagajUzytkownika();
  await prisma.pozycjaDomowa.updateMany({
    where: { id: pozycjaId, wlascicielId: id },
    data: { zrobioneO: zrobiona ? new Date() : null },
  });
  odswiez();
}

/** Czyści odhaczone pozycje jednej listy. */
export async function wyczyscListe(lista: string) {
  const { id } = await wymagajUzytkownika();
  await prisma.pozycjaDomowa.deleteMany({
    where: { wlascicielId: id, lista, zrobioneO: { not: null } },
  });
  odswiez();
}
