"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";

import { prisma } from "@/lib/prisma";
import { wymagajUzytkownika } from "@/lib/sesja";
import { oznaczOplacone, zamknijPlatnosc } from "@/server/zamowienia";

const odswiez = () => revalidatePath("/panel", "layout");

/** Ręczne potwierdzenie wpłaty, np. przelewu. Wysyła klientowi e-mail. */
export async function potwierdzWplate(id: number) {
  await wymagajUzytkownika();
  await oznaczOplacone(id);
  odswiez();
}

export async function zmienStatus(id: number, status: "ZREALIZOWANE" | "ANULOWANE" | "PRZYWROC") {
  await wymagajUzytkownika();
  const z = await prisma.zamowienie.findUnique({ where: { id } });
  if (!z) return;

  if (status === "PRZYWROC") {
    await prisma.zamowienie.update({
      where: { id },
      data: {
        status: z.oplaconeO ? "OPLACONE" : z.rodzaj === "ZAPYTANIE" ? "NOWE" : "OCZEKUJE",
        zrealizowaneO: null,
      },
    });
  } else {
    await prisma.zamowienie.update({
      where: { id },
      data: { status, zrealizowaneO: status === "ZREALIZOWANE" ? new Date() : null },
    });
    if (status === "ANULOWANE" && z.stripeSesja && !z.oplaconeO) {
      await zamknijPlatnosc(z.stripeSesja);
    }
  }
  odswiez();
}

export async function zapiszNotatkeZamowienia(id: number, form: FormData) {
  await wymagajUzytkownika();
  await prisma.zamowienie.updateMany({
    where: { id },
    data: { notatka: String(form.get("notatka") ?? "").trim().slice(0, 5000) || null },
  });
  odswiez();
}

/** Usuwa tylko nieopłacone zapytania i anulowane zamówienia, razem z danymi klienta. */
export async function usunZamowienie(id: number) {
  await wymagajUzytkownika();
  const { count } = await prisma.zamowienie.deleteMany({
    where: { id, oplaconeO: null, OR: [{ rodzaj: "ZAPYTANIE" }, { status: "ANULOWANE" }] },
  });
  odswiez();
  if (count) redirect("/panel/zamowienia");
}
