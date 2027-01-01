"use server";

import { after } from "next/server";
import { redirect } from "next/navigation";
import { z } from "zod";

import { wyslijDoKlienta } from "@/lib/mail";
import { maBaze, prisma } from "@/lib/prisma";
import { blokiLogowania } from "@/lib/wiadomosci";
import { linkLogowania, pobierzKlienta, wylogujKlienta, zalogujLinkiem } from "@/server/klient";
import { mailDoKlienta } from "@/server/wiadomosci";

export type StanLogowania = { wyslane?: string; blad?: string };

export async function poprosOLink(_poprzedni: StanLogowania, form: FormData): Promise<StanLogowania> {
  const email = z.string().trim().toLowerCase().max(200).pipe(z.email()).safeParse(form.get("email"));
  if (!email.success) return { blad: "Podaj poprawny adres e-mail." };

  // Odpowiedź jest taka sama i równie szybka dla każdego adresu. Inaczej dałoby się
  // sprawdzać, kto kupił planer.
  after(async () => {
    try {
      const link = maBaze() ? await linkLogowania(email.data) : null;
      if (!link) return;
      await wyslijDoKlienta({
        do: email.data,
        ...(await mailDoKlienta("planer-logowanie", { imie: "", numer: "" }, blokiLogowania(link))),
      });
    } catch (e) {
      console.error("Planer: link do logowania nie został wysłany.", e);
    }
  });
  return { wyslane: email.data };
}

export async function wejdz(klucz: string) {
  redirect((await zalogujLinkiem(klucz)) ? "/planer" : "/planer/logowanie?link=wygasl");
}

export async function wyloguj() {
  await wylogujKlienta();
  redirect("/planer/logowanie");
}

/** Kasuje wpisy i wylogowuje wszystkie urządzenia. Zakup zostaje, więc można zacząć od nowa. */
export async function usunDanePlanera(form: FormData) {
  const klient = await pobierzKlienta();
  if (!klient) redirect("/planer/logowanie");
  if (form.get("potwierdzam") !== "tak") redirect("/planer/konto");
  await prisma.$transaction([
    prisma.kartaPlanera.deleteMany({ where: { wlascicielId: klient.id } }),
    prisma.kluczKlienta.deleteMany({ where: { uzytkownikId: klient.id } }),
  ]);
  await wylogujKlienta();
  redirect("/planer/logowanie?dane=usuniete");
}
