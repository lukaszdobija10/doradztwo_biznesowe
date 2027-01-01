import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { Naglowek, Pas, Sekcja, przycisk } from "@/components/ui";
import { pobierzKlienta } from "@/server/klient";
import { usunDanePlanera, wyloguj } from "@/server/klient-actions";

export const metadata: Metadata = {
  title: "Konto w planerze",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

export default async function KontoPlanera() {
  const klient = await pobierzKlienta();
  if (!klient) redirect("/planer/logowanie");

  return (
    <>
      <Pas tytul="Twoje konto" opis={klient.email} />
      <Sekcja>
        <div className="flex flex-wrap gap-3">
          <a href="/planer" className={przycisk.limonka}>
            Otwórz planer
          </a>
          <form action={wyloguj}>
            <button type="submit" className={przycisk.obrys}>
              Wyloguj się
            </button>
          </form>
        </div>
      </Sekcja>
      <Sekcja tlo="panel">
        <Naglowek>Twoje dane</Naglowek>
        <div className="flex max-w-[640px] flex-col gap-4 text-lg">
          <p>
            Kopię wszystkich wpisów pobierzesz w planerze, w widoku{" "}
            <a href="/planer#fundament" className="underline underline-offset-4">
              Fundament
            </a>
            .
          </p>
          <form action={usunDanePlanera} className="flex flex-col items-start gap-5">
            <p>Możesz usunąć wszystkie wpisy. Zakup zostaje, więc zaczniesz wtedy od pustego planera.</p>
            <label className="flex items-start gap-3">
              <input type="checkbox" name="potwierdzam" value="tak" required className="mt-1.5 size-5 shrink-0 accent-ink" />
              <span>Chcę usunąć wszystkie wpisy. Wiem, że nie da się ich odzyskać.</span>
            </label>
            <button type="submit" className={przycisk.obrys}>
              Usuń wpisy
            </button>
          </form>
        </div>
      </Sekcja>
    </>
  );
}
