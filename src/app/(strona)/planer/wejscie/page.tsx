import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { Pas, Sekcja, przycisk } from "@/components/ui";
import { maBaze } from "@/lib/prisma";
import { wlascicielLinku } from "@/server/klient";
import { wejdz } from "@/server/klient-actions";

export const metadata: Metadata = {
  title: "Wejście do planera",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

/** Link z e-maila. Loguje dopiero przycisk, a adres pokazuje, czyj planer się otworzy. */
export default async function Wejscie({ searchParams }: { searchParams: Promise<{ klucz?: string | string[] }> }) {
  const { klucz } = await searchParams;
  const email = typeof klucz === "string" && maBaze() ? await wlascicielLinku(klucz) : undefined;
  if (typeof klucz !== "string" || !email) redirect("/planer/logowanie?link=wygasl");

  return (
    <>
      <Pas tytul="Twój planer" opis="Jedno kliknięcie i jesteś w środku." />
      <Sekcja>
        <form action={wejdz.bind(null, klucz)} className="flex max-w-[560px] flex-col items-start gap-6 text-lg">
          <p>
            Logujesz się jako <strong className="break-words">{email}</strong>.
          </p>
          <button type="submit" className={przycisk.limonka}>
            Otwórz planer
          </button>
          <p className="text-base text-muted">
            Ta przeglądarka zapamięta logowanie. Na cudzym urządzeniu wyloguj się po zakończeniu pracy.
          </p>
        </form>
      </Sekcja>
    </>
  );
}
