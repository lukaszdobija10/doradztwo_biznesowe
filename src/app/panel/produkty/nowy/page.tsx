import type { Metadata } from "next";

import FormularzProduktu from "@/components/panel/FormularzProduktu";
import { Powrot, Tytul } from "@/components/panel/ui";
import { wymagajUzytkownika } from "@/lib/sesja";
import { wszystkieProdukty } from "@/server/dane";

export const metadata: Metadata = { title: "Nowy produkt" };

export default async function NowyProdukt() {
  await wymagajUzytkownika();
  const lista = await wszystkieProdukty();
  return (
    <div className="space-y-8">
      <div className="space-y-3">
        <Powrot href="/panel/produkty">Wszystkie produkty</Powrot>
        <Tytul>Nowy produkt</Tytul>
      </div>
      <FormularzProduktu tematy={lista.map((p) => [p.slug, p.nazwa])} />
    </div>
  );
}
