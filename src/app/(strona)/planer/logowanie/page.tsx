import type { Metadata } from "next";

import LogowanieKlienta from "@/components/LogowanieKlienta";
import { Pas, Sekcja } from "@/components/ui";

export const metadata: Metadata = {
  title: "Logowanie do planera",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

export default async function LogowaniePlanera({
  searchParams,
}: {
  searchParams: Promise<{ link?: string; dane?: string }>;
}) {
  const { link, dane } = await searchParams;
  return (
    <>
      <Pas tytul="Zaloguj się do planera" opis="Wyślę Ci link. Nie potrzebujesz hasła." />
      <Sekcja>
        <div className="flex max-w-[560px] flex-col gap-8">
          {link === "wygasl" && (
            <p role="alert" className="rounded-lg bg-panel p-6 text-lg">
              Ten link wygasł albo został już użyty. Poproś o nowy.
            </p>
          )}
          {dane === "usuniete" && (
            <p role="status" className="rounded-lg bg-panel p-6 text-lg">
              Wpisy z planera zostały usunięte.
            </p>
          )}
          <LogowanieKlienta />
          <p className="text-muted">
            Nie masz planera?{" "}
            <a href="/planer" className="text-ink underline underline-offset-4">
              Zobacz demo
            </a>
            . Prowadzisz tę stronę?{" "}
            <a href="/logowanie?powrot=/planer" className="text-ink underline underline-offset-4">
              Zaloguj się przez Google
            </a>
            .
          </p>
        </div>
      </Sekcja>
    </>
  );
}
