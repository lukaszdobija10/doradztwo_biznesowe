import "server-only";

import { createHash, randomBytes } from "node:crypto";
import { cache } from "react";

import { cookies } from "next/headers";

import { maBaze, prisma } from "@/lib/prisma";
import { SLUG_PLANERA } from "@/lib/planer";
import { pobierzUzytkownika } from "@/lib/sesja";
import { adresStrony } from "@/lib/sklep";

/**
 * Logowanie klientów planera, oddzielone od panelu.
 *
 * Panel wpuszcza wyłącznie konta Google z PANEL_EMAILS (src/lib/sesja.ts). Klient
 * dostaje własne ciasteczko, które otwiera tylko planer z jego danymi. O dostępie
 * decyduje opłacone zamówienie, sprawdzane przy każdym żądaniu, więc anulowanie
 * zamówienia zamyka planer od razu.
 */
const CIASTKO = "ld-planer";
const GODZINA = 3_600_000;
const DOBA = 24 * GODZINA;
const SESJA = 180 * DOBA;
/** Tyle linków do logowania wyślemy na jeden adres w ciągu godziny. */
const LINKOW_NA_GODZINE = 5;

const skrotKlucza = (klucz: string) => createHash("sha256").update(klucz).digest("hex");

async function nowyKlucz(uzytkownikId: string, rodzaj: "LINK" | "SESJA", waznosc: number) {
  const klucz = randomBytes(32).toString("base64url");
  await prisma.kluczKlienta.deleteMany({ where: { wygasa: { lt: new Date() } } });
  await prisma.kluczKlienta.create({
    data: { skrot: skrotKlucza(klucz), uzytkownikId, rodzaj, wygasa: new Date(Date.now() + waznosc) },
  });
  return klucz;
}

async function maPlaner(email: string) {
  const ile = await prisma.zamowienie.count({
    where: {
      email,
      oplaconeO: { not: null },
      cyfroweO: { not: null },
      status: { not: "ANULOWANE" },
      pozycje: { some: { slug: SLUG_PLANERA } },
    },
  });
  return ile > 0;
}

/**
 * Jednorazowy link, który otwiera planer. Wolno go wysłać tylko e-mailem na ten
 * adres. Pokazany na stronie zamówienia wpuszczałby każdego, kto przy zakupie
 * wpisze cudzy adres.
 */
export async function linkDoPlanera(email: string, waznosc = 7 * DOBA) {
  const { id } = await prisma.uzytkownik.upsert({ where: { email }, create: { email }, update: {} });
  return `${adresStrony()}/planer/wejscie?klucz=${await nowyKlucz(id, "LINK", waznosc)}`;
}

/** Link dla kogoś, kto wpisał adres na stronie logowania. `null`, gdy nie ma planera albo prosi za często. */
export async function linkLogowania(email: string) {
  if (!(await maPlaner(email))) return null;
  const ostatnie = await prisma.kluczKlienta.count({
    where: { uzytkownik: { email }, rodzaj: "LINK", utworzony: { gt: new Date(Date.now() - GODZINA) } },
  });
  return ostatnie < LINKOW_NA_GODZINE ? linkDoPlanera(email, GODZINA) : null;
}

const waznyKlucz = (klucz: string, rodzaj: "LINK" | "SESJA") =>
  prisma.kluczKlienta.findFirst({
    where: { skrot: skrotKlucza(klucz), rodzaj, wygasa: { gt: new Date() } },
    select: { skrot: true, wygasa: true, uzytkownik: { select: { id: true, email: true } } },
  });

/** Czyj jest link. Samo otwarcie go nie zużywa, bo programy pocztowe sprawdzają odnośniki. */
export const wlascicielLinku = async (klucz: string) => (await waznyKlucz(klucz, "LINK"))?.uzytkownik.email;

const zapiszCiastko = async (klucz: string) =>
  (await cookies()).set(CIASTKO, klucz, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: SESJA / 1000,
  });

/** Zamienia link na zalogowaną przeglądarkę. Każdy link działa raz. */
export async function zalogujLinkiem(klucz: string): Promise<boolean> {
  const link = await waznyKlucz(klucz, "LINK");
  if (!link) return false;
  const { count } = await prisma.kluczKlienta.deleteMany({ where: { skrot: link.skrot, rodzaj: "LINK" } });
  if (count !== 1) return false;
  await zapiszCiastko(await nowyKlucz(link.uzytkownik.id, "SESJA", SESJA));
  return true;
}

const sesjaKlienta = cache(async () => {
  const klucz = (await cookies()).get(CIASTKO)?.value;
  const sesja = klucz && maBaze() ? await waznyKlucz(klucz, "SESJA") : null;
  return sesja && (await maPlaner(sesja.uzytkownik.email)) ? { ...sesja, klucz: klucz! } : null;
});

/** Zalogowany klient planera. Nie daje dostępu do panelu. */
export const pobierzKlienta = async () => (await sesjaKlienta())?.uzytkownik ?? null;

/** Kto regularnie korzysta z planera, nie musi logować się od nowa. */
export async function przedluzSesje() {
  const sesja = await sesjaKlienta();
  if (!sesja || sesja.wygasa.getTime() - Date.now() > SESJA - 30 * DOBA) return;
  await prisma.kluczKlienta.updateMany({
    where: { skrot: sesja.skrot },
    data: { wygasa: new Date(Date.now() + SESJA) },
  });
  await zapiszCiastko(sesja.klucz);
}

export async function wylogujKlienta() {
  const jar = await cookies();
  const klucz = jar.get(CIASTKO)?.value;
  if (klucz && maBaze()) await prisma.kluczKlienta.deleteMany({ where: { skrot: skrotKlucza(klucz), rodzaj: "SESJA" } });
  jar.delete(CIASTKO);
}

/** Właściciel strony albo klient. Obaj widzą wyłącznie własne karty. */
export async function ktoWPlanerze(): Promise<{ id: string; klient: boolean } | null> {
  const wlasciciel = await pobierzUzytkownika();
  if (wlasciciel) return { id: wlasciciel.id, klient: false };
  const klient = await pobierzKlienta();
  return klient && { id: klient.id, klient: true };
}
