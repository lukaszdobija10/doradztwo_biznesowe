"use server";

import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { z } from "zod";

import { prisma } from "@/lib/prisma";
import { wymagajUzytkownika } from "@/lib/sesja";
import { oznaczOplacone, wyslijEbooki, zamknijPlatnosc } from "@/server/zamowienia";

const odswiez = () => revalidatePath("/panel", "layout");

/** Ręczne potwierdzenie wpłaty, np. przelewu. Wysyła klientowi e-mail. */
export async function potwierdzWplate(id: number) {
  await wymagajUzytkownika();
  await oznaczOplacone(id);
  odswiez();
}

/** Ponowna wysyłka e-booków, np. po błędzie poczty lub poprawieniu adresu. */
export async function wyslijPonownie(id: number, _poprzedni: string, form: FormData): Promise<string> {
  await wymagajUzytkownika();
  const email = z.email().max(200).safeParse(String(form.get("email") ?? "").trim().toLowerCase());
  if (!email.success) return "Podaj poprawny adres e-mail.";
  await prisma.zamowienie.updateMany({ where: { id }, data: { email: email.data } });
  const wynik = await wyslijEbooki(id, true);
  odswiez();
  return wynik === "wyslane" ? `Wysłane na ${email.data}.` : "Nie udało się wysłać. Spróbuj za chwilę.";
}

export async function zmienStatus(id: number, status: "ZREALIZOWANE" | "ANULOWANE" | "PRZYWROC") {
  await wymagajUzytkownika();
  const zam = await prisma.zamowienie.findUnique({ where: { id } });
  if (!zam) return;

  if (status === "PRZYWROC") {
    await prisma.zamowienie.update({
      where: { id },
      data: {
        status: zam.oplaconeO ? "OPLACONE" : zam.rodzaj === "ZAPYTANIE" ? "NOWE" : "OCZEKUJE",
        zrealizowaneO: null,
      },
    });
  } else {
    await prisma.zamowienie.update({
      where: { id },
      data: { status, zrealizowaneO: status === "ZREALIZOWANE" ? new Date() : null },
    });
    if (status === "ANULOWANE" && zam.stripeSesja && !zam.oplaconeO) {
      await zamknijPlatnosc(zam.stripeSesja);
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

/**
 * Usuwa tylko nieopłacone zapytania, anulowane zamówienia i próby z trybu
 * testowego Stripe, razem z danymi klienta.
 */
export async function usunZamowienie(id: number) {
  await wymagajUzytkownika();
  const zam = await prisma.zamowienie.findUnique({ where: { id }, select: { stripeSesja: true } });
  // Prefiks sprawdzamy tutaj: warunek LIKE w DELETE kończył się na serwerze błędem.
  const testowe = zam?.stripeSesja?.startsWith("cs_test_");
  const { count } = await prisma.zamowienie.deleteMany({
    where: testowe
      ? { id }
      : { id, oplaconeO: null, OR: [{ rodzaj: "ZAPYTANIE" }, { status: "ANULOWANE" }] },
  });
  odswiez();
  if (count) redirect("/panel/zamowienia");
}
