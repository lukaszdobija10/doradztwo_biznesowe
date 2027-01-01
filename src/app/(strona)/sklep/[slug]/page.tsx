import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { connection } from "next/server";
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
import { SLUG_KART } from "@/lib/karty";
import { SLUG_PLANERA } from "@/lib/planer";
import { kroki } from "@/lib/site";
import { znajdzProdukt } from "@/server/oferta";

type Props = { params: Promise<{ slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  await connection();
  const p = await znajdzProdukt((await params).slug);
  return { title: p?.nazwa, description: p?.opis };
}

export default async function StronaProduktu({ params }: Props) {
  await connection();
  const produkt = await znajdzProdukt((await params).slug);
  // Produkt ukryty, usunięty albo bez własnej strony: pokazujemy resztę oferty.
  if (!produkt?.strona) redirect("/sklep");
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
          {produkt.slug === SLUG_PLANERA && (
            <p className="text-lg">
              Chcesz najpierw sprawdzić?{" "}
              <a href="/planer" className="font-bold underline underline-offset-4">
                Otwórz demo z przykładowymi danymi
              </a>
            </p>
          )}
          {produkt.slug === SLUG_KART && (
            // Zwykły odnośnik: karty to osobny dokument, poza układem strony.
            <p className="text-lg">
              Chcesz najpierw sprawdzić?{" "}
              <a href="/gra2027" className="font-bold underline underline-offset-4">
                Wypróbuj 10 pytań bezpłatnie
              </a>
            </p>
          )}
        </div>
      </section>

      {strona.dlaKogo.length > 0 && (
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
      )}

      {strona.lista.punkty.length > 0 && (
        <Sekcja>
          <div className="grid gap-x-20 gap-y-10 lg:grid-cols-[2fr_3fr]">
            <Naglowek>{strona.lista.tytul}</Naglowek>
            <ListaPunktow punkty={strona.lista.punkty.map((tytul) => ({ tytul }))} />
          </div>
        </Sekcja>
      )}

      {strona.program && (
        <Sekcja tlo="panel">
          <div className="grid gap-x-20 gap-y-10 lg:grid-cols-[2fr_3fr]">
            <div className="flex flex-col gap-6">
              <Naglowek>{strona.program.tytul}</Naglowek>
              {strona.program.wstep && <p className="text-lg">{strona.program.wstep}</p>}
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
