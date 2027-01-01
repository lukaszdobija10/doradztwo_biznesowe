import type { Metadata } from "next";
import Link from "next/link";

import { Karta, Tytul, Wiersz } from "@/components/panel/ui";
import { chwila } from "@/lib/daty";
import { wymagajUzytkownika } from "@/lib/sesja";
import { WIADOMOSCI, type Klucz } from "@/lib/wiadomosci";
import { tresciWiadomosci } from "@/server/wiadomosci";

export const metadata: Metadata = { title: "Wiadomości" };

export default async function Wiadomosci() {
  await wymagajUzytkownika();
  const t = await tresciWiadomosci();
  const lista: [Klucz | "podpis", string, string][] = [
    ...(Object.keys(WIADOMOSCI) as Klucz[]).map(
      (k): [Klucz, string, string] => [k, WIADOMOSCI[k].nazwa, WIADOMOSCI[k].kiedy],
    ),
    ["podpis", "Podpis", "Wspólny dla wszystkich maili do klientów."],
  ];

  return (
    <div className="space-y-8">
      <Tytul opis="Maile, które strona sama wysyła do klientów.">Wiadomości</Tytul>
      <Karta>
        <ul>
          {lista.map(([klucz, nazwa, opis]) => {
            const kiedy = t.zmieniona(klucz);
            return (
              <Wiersz key={klucz}>
                <div className="min-w-0 flex-1 basis-60">
                  <Link href={`/panel/wiadomosci/${klucz}`} className="font-bold hover:underline">
                    {nazwa}
                  </Link>
                  <p className="text-sm text-muted">{opis}</p>
                </div>
                <p className="text-sm text-muted">{kiedy ? `Zmieniona ${chwila(kiedy)}` : "Treść domyślna"}</p>
              </Wiersz>
            );
          })}
        </ul>
      </Karta>
    </div>
  );
}
