import type { Metadata } from "next";
import { connection } from "next/server";
import WidokKoszyka from "@/components/WidokKoszyka";
import { Pas, Sekcja } from "@/components/ui";
import { doKoszyka } from "@/lib/oferta";
import { regulaminUrl, sposoby, trybTestowy } from "@/lib/sklep";
import { oferta } from "@/server/oferta";

export const metadata: Metadata = { title: "Koszyk", robots: { index: false } };

export default async function StronaKoszyka() {
  // Dostępne sposoby płatności zależą od konfiguracji serwera, nie od builda.
  await connection();
  const dostepne = await sposoby();
  return (
    <>
      <Pas tytul="Koszyk" />
      <Sekcja>
        <WidokKoszyka
          produkty={(await oferta()).filter(doKoszyka)}
          sposoby={dostepne}
          regulamin={regulaminUrl() || "/regulamin"}
          test={trybTestowy() && dostepne.includes("online")}
        />
      </Sekcja>
    </>
  );
}
