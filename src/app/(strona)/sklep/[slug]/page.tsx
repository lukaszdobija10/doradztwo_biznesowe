import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { PrzyciskKoszyka } from "@/components/Koszyk";
import { Cechy, Cena, Okladka } from "@/components/ProductCard";
import {
  Akordeon,
  KONTENER,
  Kroki,
  ListaPunktow,
  Naglowek,
  Sekcja,
  Wezwanie,
  przycisk,
} from "@/components/ui";
import { produkty, znajdzProdukt } from "@/lib/oferta";
import { kroki } from "@/lib/site";

type Props = { params: Promise<{ slug: string }> };

// Własną stronę mają tylko produkty z uzupełnionym polem `strona`.
export const dynamicParams = false;
export function generateStaticParams() {
  return produkty.filter((p) => p.strona).map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const p = znajdzProdukt((await params).slug);
  return { title: p?.nazwa, description: p?.opis };
}

export default async function StronaProduktu({ params }: Props) {
  const produkt = znajdzProdukt((await params).slug);
  if (!produkt?.strona) notFound();
  const { strona, akcja } = produkt;

  return (
    <>
      <div className={`${KONTENER} pt-6`}>
        <nav aria-label="Ścieżka" className="flex flex-wrap items-center gap-2 text-sm text-muted">
          <Link href="/sklep" className="inline-flex min-h-11 items-center text-ink underline">
            Sklep
          </Link>
          <span aria-hidden>/</span>
          <span aria-current="page">{produkt.nazwa}</span>
        </nav>
      </div>

      <section
        className={`${KONTENER} grid items-center gap-x-16 gap-y-10 pb-16 pt-6 md:pb-[104px] lg:grid-cols-2`}
      >
        <Okladka produkt={produkt} duza />
        <div className="flex flex-col gap-8">
          <p className="text-lg">{strona.wstep}</p>
          {produkt.cechy && <Cechy cechy={produkt.cechy} />}
          <div className="flex flex-wrap items-center gap-x-10 gap-y-6 border-t border-line pt-6">
            <Cena produkt={produkt} duza />
            {akcja.typ === "koszyk" ? (
              <PrzyciskKoszyka slug={produkt.slug} wariant="limonka" />
            ) : (
              <Link href={akcja.href} className={przycisk.limonka}>
                {akcja.tekst}
              </Link>
            )}
          </div>
        </div>
      </section>

      <Sekcja tlo="panel">
        <Naglowek>Dla kogo</Naglowek>
        <ul className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
          {strona.dlaKogo.map((d) => (
            <li key={d} className="rounded-lg border border-line bg-white p-6 text-lg">
              {d}
            </li>
          ))}
        </ul>
      </Sekcja>

      <Sekcja>
        <div className="grid gap-x-20 gap-y-10 lg:grid-cols-[2fr_3fr]">
          <Naglowek>{strona.lista.tytul}</Naglowek>
          <ListaPunktow punkty={strona.lista.punkty.map((tytul) => ({ tytul }))} />
        </div>
      </Sekcja>

      {strona.program && (
        <Sekcja tlo="panel">
          <div className="grid gap-x-20 gap-y-10 lg:grid-cols-[2fr_3fr]">
            <div className="flex flex-col gap-6">
              <Naglowek>{strona.program.tytul}</Naglowek>
              <p className="text-lg">{strona.program.wstep}</p>
            </div>
            <Akordeon lista={strona.program.moduly} />
          </div>
        </Sekcja>
      )}

      {strona.kroki && (
        <div className="border-t border-line">
          <Sekcja>
            <Naglowek>Jak wygląda współpraca</Naglowek>
            <Kroki lista={kroki} />
          </Sekcja>
        </div>
      )}

      <Wezwanie
        tytul={strona.cta.tytul}
        przyciskTekst={strona.cta.przycisk}
        href={`/kontakt?temat=${strona.cta.temat ?? produkt.slug}`}
      />
    </>
  );
}
