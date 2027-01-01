import type { Metadata } from "next";
import { connection } from "next/server";
import WidokKoszyka from "@/components/WidokKoszyka";
import { Pas, Sekcja } from "@/components/ui";
import { regulaminUrl, sposoby } from "@/lib/sklep";

export const metadata: Metadata = { title: "Koszyk", robots: { index: false } };

export default async function StronaKoszyka() {
  // Dostępne sposoby płatności zależą od konfiguracji serwera, nie od builda.
  await connection();
  return (
    <>
      <Pas tytul="Koszyk" />
      <Sekcja>
        <WidokKoszyka sposoby={sposoby()} regulamin={regulaminUrl()} />
      </Sekcja>
    </>
  );
}
