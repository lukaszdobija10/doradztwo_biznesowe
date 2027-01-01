import type { Metadata } from "next";
import Link from "next/link";

import { Karta, PRZYCISK, Pusto, Tytul } from "@/components/panel/ui";
import { zlGr } from "@/lib/kwoty";
import { bruttoGr, kategorie } from "@/lib/oferta";
import { wymagajUzytkownika } from "@/lib/sesja";
import { wszystkieProdukty } from "@/server/dane";
import { plikiProduktow } from "@/server/pliki";
import { pokazProdukt, przesunProdukt } from "@/server/panel-produkty-actions";

export const metadata: Metadata = { title: "Produkty" };

const STRZALKA =
  "flex size-11 cursor-pointer items-center justify-center rounded-lg border border-black/15 transition-colors hover:border-ink disabled:cursor-default disabled:opacity-30 disabled:hover:border-black/15";

export default async function Produkty() {
  await wymagajUzytkownika();
  const [lista, pliki] = await Promise.all([wszystkieProdukty(), plikiProduktow()]);
  const zPlikiem = new Set(pliki.map((p) => p.slug));

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <Tytul opis="Kolejność na liście jest taka sama jak w sklepie.">Produkty</Tytul>
        <Link href="/panel/produkty/nowy" className={`${PRZYCISK} inline-flex items-center`}>
          Dodaj produkt
        </Link>
      </div>

      {lista.length === 0 ? (
        <Pusto>Sklep jest pusty. Dodaj pierwszy produkt.</Pusto>
      ) : (
        <Karta>
          <ul>
            {lista.map((p, i) => (
              <li
                key={p.id}
                className="flex flex-wrap items-center gap-x-5 gap-y-3 border-b border-black/5 py-4 last:border-0"
              >
                <div className="min-w-0 flex-1 basis-44">
                  <Link href={`/panel/produkty/${p.id}`} className="font-bold hover:underline">
                    {p.nazwa}
                  </Link>
                  <p className="text-sm text-muted">
                    {kategorie.find((k) => k.id === p.kategoria)?.nazwa ?? p.kategoria}
                    {p.cenaPrzedGr !== null && ", w obniżce"}
                    {p.kategoria === "ebooki" && !zPlikiem.has(p.slug) && (
                      <strong className="text-amber-800">, brak pliku</strong>
                    )}
                  </p>
                </div>
                <div className="basis-36">
                  {p.nettoGr === null ? (
                    <span className="text-sm text-muted">{p.cenaTekst ?? "bez ceny"}</span>
                  ) : (
                    <>
                      <strong className="whitespace-nowrap">{zlGr(bruttoGr(p.nettoGr, p.vat))}</strong>
                      <p className="text-sm whitespace-nowrap text-muted">{zlGr(p.nettoGr)} netto</p>
                    </>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <form action={pokazProdukt.bind(null, p.id, !p.widoczny)}>
                    <button
                      type="submit"
                      aria-label={`${p.widoczny ? "Ukryj w sklepie" : "Pokaż w sklepie"}: ${p.nazwa}`}
                      className={`min-h-11 w-28 cursor-pointer rounded-lg border text-sm transition-colors hover:border-ink ${
                        p.widoczny ? "border-black/15" : "border-amber-300 bg-amber-50 font-bold text-amber-950"
                      }`}
                    >
                      {p.widoczny ? "Ukryj" : "Ukryty, pokaż"}
                    </button>
                  </form>
                  {([-1, 1] as const).map((o) => (
                    <form key={o} action={przesunProdukt.bind(null, p.id, o)}>
                      <button
                        type="submit"
                        disabled={o < 0 ? i === 0 : i === lista.length - 1}
                        aria-label={`Przesuń ${o < 0 ? "wyżej" : "niżej"}: ${p.nazwa}`}
                        className={STRZALKA}
                      >
                        <svg aria-hidden width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                          <path d={o < 0 ? "M6 15l6-6 6 6" : "M6 9l6 6 6-6"} />
                        </svg>
                      </button>
                    </form>
                  ))}
                </div>
              </li>
            ))}
          </ul>
        </Karta>
      )}
    </div>
  );
}
