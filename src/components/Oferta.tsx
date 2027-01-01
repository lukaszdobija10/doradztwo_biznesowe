"use client";

import { useState } from "react";
import ProductCard from "@/components/ProductCard";
import { Naglowek } from "@/components/ui";
import { kategorie, type Kategoria, type Produkt } from "@/lib/oferta";
import { kontakt } from "@/lib/site";

/** Karty oferty z filtrem. Bez `tylko` pokazuje wszystkie kategorie. */
export default function Oferta({
  produkty,
  tylko,
  tytul,
}: {
  produkty: Produkt[];
  tylko?: Kategoria[];
  tytul?: string;
}) {
  const [wybrana, setWybrana] = useState<Kategoria | null>(null);

  const dostepne = kategorie.filter(
    (k) => (!tylko || tylko.includes(k.id)) && produkty.some((p) => p.kategoria === k.id),
  );
  const lista = produkty.filter((p) =>
    wybrana ? p.kategoria === wybrana : dostepne.some((k) => k.id === p.kategoria),
  );

  if (lista.length === 0) {
    return (
      <>
        {tytul && <Naglowek>{tytul}</Naglowek>}
        <p className="text-lg">
          Zadzwoń, a opowiem o aktualnej ofercie:{" "}
          <a href={kontakt.telefonHref} className="font-bold underline">
            {kontakt.telefon}
          </a>
        </p>
      </>
    );
  }

  return (
    <>
      <div className="flex flex-wrap items-end justify-between gap-6">
        {tytul && <Naglowek>{tytul}</Naglowek>}
        <div role="group" aria-label="Filtruj ofertę" className="flex flex-wrap gap-3">
          {[{ id: null, nazwa: "Wszystkie" }, ...dostepne].map((k) => (
            <button
              key={k.nazwa}
              type="button"
              aria-pressed={wybrana === k.id}
              onClick={() => setWybrana(k.id)}
              className={`min-h-12 cursor-pointer rounded-full border border-ink px-7 py-3 text-sm font-bold transition-colors ${
                wybrana === k.id ? "bg-ink text-white" : "bg-white text-ink hover:bg-panel"
              }`}
            >
              {k.nazwa}
            </button>
          ))}
        </div>
      </div>
      <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
        {lista.map((p) => (
          <ProductCard key={p.slug} produkt={p} />
        ))}
      </div>
    </>
  );
}
