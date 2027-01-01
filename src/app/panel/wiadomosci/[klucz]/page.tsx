import type { Metadata } from "next";
import { notFound } from "next/navigation";

import EdytorWiadomosci from "@/components/panel/EdytorWiadomosci";
import { Powrot, Tytul } from "@/components/panel/ui";
import { wymagajUzytkownika } from "@/lib/sesja";
import { WIADOMOSCI, type Klucz } from "@/lib/wiadomosci";
import { tresciWiadomosci } from "@/server/wiadomosci";

export const metadata: Metadata = { title: "Wiadomość" };

const KLUCZE = [...Object.keys(WIADOMOSCI), "podpis"];

export default async function EdycjaWiadomosci({ params }: { params: Promise<{ klucz: string }> }) {
  await wymagajUzytkownika();
  const { klucz: k } = await params;
  if (!KLUCZE.includes(k)) notFound();

  const klucz = k as Klucz | "podpis";
  const t = await tresciWiadomosci();
  const opis = klucz === "podpis" ? null : WIADOMOSCI[klucz];

  return (
    <div className="space-y-8">
      <div className="space-y-3">
        <Powrot href="/panel/wiadomosci">Wszystkie wiadomości</Powrot>
        <Tytul opis={opis?.kiedy ?? "Stoi na końcu każdego maila do klienta."}>{opis?.nazwa ?? "Podpis"}</Tytul>
      </div>
      <EdytorWiadomosci
        key={klucz}
        klucz={klucz}
        dane={{ ...t.tresc(klucz === "podpis" ? "zamowienie" : klucz), podpis: t.podpis }}
        zmieniona={Boolean(t.zmieniona(klucz))}
      />
    </div>
  );
}
