"use server";

import { revalidatePath } from "next/cache";

import { KAWALEK, MAKS_PLIK } from "@/lib/pliki";
import { prisma } from "@/lib/prisma";
import { wymagajUzytkownika } from "@/lib/sesja";

/** Zaczyna wgrywanie. Dotychczasowy plik działa, dopóki nowy nie jest kompletny. */
export async function zacznijPlik(produktId: number, nazwa: string, rozmiar: number) {
  await wymagajUzytkownika();
  if (!Number.isInteger(rozmiar) || rozmiar < 1 || rozmiar > MAKS_PLIK) return null;
  const produkt = await prisma.produkt.findUnique({ where: { id: produktId } });
  if (!produkt) return null;
  const czysta = String(nazwa).replace(/[\u0000-\u001f"\\/:*?<>|]/g, "").replace(/\.pdf$/i, "").trim().slice(0, 190);
  // Resztki po przerwanych próbach.
  await prisma.plik.deleteMany({ where: { slug: produkt.slug, gotowy: false } });
  const plik = await prisma.plik.create({
    data: { slug: produkt.slug, nazwa: `${czysta || produkt.slug}.pdf`, rozmiar },
  });
  return plik.id;
}

export async function dodajKawalek(plikId: number, nr: number, form: FormData) {
  await wymagajUzytkownika();
  const kawalek = form.get("kawalek");
  if (!(kawalek instanceof Blob) || kawalek.size > KAWALEK || !Number.isInteger(nr) || nr < 0) return false;
  const plik = await prisma.plik.findUnique({ where: { id: plikId } });
  if (!plik || plik.gotowy) return false;
  const dane = new Uint8Array(await kawalek.arrayBuffer());
  await prisma.czescPliku.upsert({
    where: { plikId_nr: { plikId, nr } },
    create: { plikId, nr, dane },
    update: { dane },
  });
  return true;
}

/** Sprawdza całość i dopiero wtedy podmienia poprzednią wersję. */
export async function zakonczPlik(plikId: number): Promise<string | null> {
  await wymagajUzytkownika();
  const plik = await prisma.plik.findUnique({ where: { id: plikId } });
  if (!plik || plik.gotowy) return "Wgrywanie zostało przerwane. Spróbuj jeszcze raz.";

  let suma = 0;
  const ile = Math.ceil(plik.rozmiar / KAWALEK);
  for (let nr = 0; nr < ile; nr++) {
    const czesc = await prisma.czescPliku.findUnique({ where: { plikId_nr: { plikId, nr } } });
    if (!czesc) return "Nie cały plik dotarł. Spróbuj jeszcze raz.";
    if (nr === 0 && Buffer.from(czesc.dane.slice(0, 5)).toString("latin1") !== "%PDF-") {
      await prisma.plik.deleteMany({ where: { id: plikId } });
      return "To nie jest plik PDF.";
    }
    suma += czesc.dane.length;
  }
  if (suma !== plik.rozmiar) return "Nie cały plik dotarł. Spróbuj jeszcze raz.";

  await prisma.plik.update({ where: { id: plikId }, data: { gotowy: true } });
  await prisma.plik.deleteMany({ where: { slug: plik.slug, id: { not: plikId } } });
  revalidatePath("/panel", "layout");
  return null;
}
