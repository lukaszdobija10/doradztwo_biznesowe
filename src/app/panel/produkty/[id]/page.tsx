import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";

import FormularzProduktu from "@/components/panel/FormularzProduktu";
import PlikProduktu from "@/components/panel/PlikProduktu";
import Usun from "@/components/panel/Usun";
import { Powrot, Tytul } from "@/components/panel/ui";
import { chwila } from "@/lib/daty";
import { doPola } from "@/lib/kwoty";
import type { Pary, StronaProduktu } from "@/lib/oferta";
import { wymagajUzytkownika } from "@/lib/sesja";
import { produkt, wszystkieProdukty } from "@/server/dane";
import { zJson } from "@/server/oferta";
import { plikiProduktow } from "@/server/pliki";
import { usunProdukt } from "@/server/panel-produkty-actions";

export const metadata: Metadata = { title: "Produkt" };

export default async function EdycjaProduktu({
  params,
  searchParams,
}: {
  params: Promise<{ id: string }>;
  searchParams: Promise<{ dodano?: string }>;
}) {
  await wymagajUzytkownika();
  const [{ id }, { dodano }] = await Promise.all([params, searchParams]);
  const p = /^\d{1,9}$/.test(id) ? await produkt(Number(id)) : null;
  if (!p) notFound();

  const [lista, [plik]] = await Promise.all([wszystkieProdukty(), plikiProduktow([p.slug])]);
  const strona = zJson<StronaProduktu>(p.strona);

  return (
    <div className="space-y-8">
      <div className="space-y-3">
        <Powrot href="/panel/produkty">Wszystkie produkty</Powrot>
        <div className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2">
          <Tytul>{p.nazwa}</Tytul>
          <div className="flex items-center gap-6">
            {p.widoczny && (
              <Link
                href={strona ? `/sklep/${p.slug}` : "/sklep"}
                target="_blank"
                className="flex min-h-11 items-center text-sm underline underline-offset-4"
              >
                Zobacz w sklepie
              </Link>
            )}
            <Usun akcja={usunProdukt.bind(null, p.id)} nazwa={p.nazwa} tekst="Usuń" />
          </div>
        </div>
        {dodano && (
          <p role="status" className="rounded-xl border-2 border-lime bg-white p-4">
            {p.widoczny ? "Produkt dodany, widać go już w sklepie." : "Produkt dodany, na razie ukryty."}
          </p>
        )}
      </div>
      {p.kategoria === "ebooki" && (
        <PlikProduktu
          produktId={p.id}
          plik={plik && { nazwa: plik.nazwa, rozmiar: plik.rozmiar, kiedy: chwila(plik.utworzony) }}
        />
      )}
      <FormularzProduktu
        key={p.id}
        id={p.id}
        tematy={lista.filter((x) => x.id !== p.id).map((x) => [x.slug, x.nazwa])}
        dane={{
          nazwa: p.nazwa,
          kategoria: p.kategoria,
          etykieta: p.etykieta,
          opis: p.opis ?? "",
          netto: doPola(p.nettoGr),
          vat: p.vat,
          cenaTekst: p.cenaTekst ?? "",
          cenaPrzed: doPola(p.cenaPrzedGr),
          najnizsza30: doPola(p.najnizsza30Gr),
          akcja: p.akcja,
          przyciskTekst: p.przyciskTekst ?? "",
          przyciskAdres: p.przyciskAdres ?? "",
          cechy: zJson<Pary>(p.cechy) ?? [],
          strona,
          widoczny: p.widoczny,
        }}
      />
    </div>
  );
}
