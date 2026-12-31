import Link from "next/link";
import { PrzyciskKoszyka } from "@/components/Koszyk";
import { przycisk } from "@/components/ui";
import { brutto, zl, type Produkt } from "@/lib/oferta";

export function Okladka({
  produkt,
  duza = false,
}: {
  produkt: Produkt;
  duza?: boolean;
}) {
  const Tag = duza ? "h1" : "h3";
  return (
    <div
      className={`flex flex-col justify-between gap-6 rounded-lg bg-ink p-6 text-white ${
        duza ? "aspect-[4/3]" : "aspect-[16/10]"
      }`}
    >
      <span className="text-sm text-sage">{produkt.etykieta}</span>
      <div className="flex flex-col gap-4">
        <Tag
          className={`font-bold leading-[1.15] ${
            duza ? "text-[clamp(34px,4vw,48px)]" : "text-[28px]"
          }`}
        >
          {produkt.nazwa}
        </Tag>
        <div aria-hidden className="h-1 w-12 bg-lime" />
      </div>
    </div>
  );
}

export function Cechy({ cechy }: { cechy: [string, string][] }) {
  return (
    <dl className="grid grid-cols-2 gap-x-6 gap-y-4">
      {cechy.map(([nazwa, wartosc]) => (
        <div key={nazwa}>
          <dt className="text-sm text-muted">{nazwa}</dt>
          <dd className="font-bold">{wartosc}</dd>
        </div>
      ))}
    </dl>
  );
}

export function Cena({ produkt, duza = false }: { produkt: Produkt; duza?: boolean }) {
  if (produkt.netto === undefined) {
    return produkt.cenaTekst ? <strong>{produkt.cenaTekst}</strong> : null;
  }
  return (
    <div className="flex flex-col gap-1">
      <span className="flex items-baseline gap-2">
        <strong className={duza ? "text-[40px] leading-[1.3]" : "text-2xl"}>
          {zl(brutto(produkt))}
        </strong>
        {produkt.promocja && (
          <s className="text-muted">
            <span className="sr-only">Cena przed obniżką: </span>
            {zl(produkt.promocja.cenaPrzed)}
          </s>
        )}
      </span>
      <span className="text-sm text-muted">z VAT, {zl(produkt.netto)} netto</span>
      {produkt.promocja && (
        <span className="text-sm text-muted">
          Najniższa cena z 30 dni: {zl(produkt.promocja.najnizsza30)}
        </span>
      )}
    </div>
  );
}

export default function ProductCard({ produkt }: { produkt: Produkt }) {
  const { akcja, slug, strona } = produkt;
  return (
    <article className="flex flex-col overflow-hidden rounded-lg border border-line bg-white">
      <div className="flex grow flex-col gap-5 p-5">
        <Okladka produkt={produkt} />
        {produkt.opis && <p className="text-muted">{produkt.opis}</p>}
        {produkt.cechy && <Cechy cechy={produkt.cechy} />}
      </div>
      <div className="flex min-h-24 flex-wrap items-center justify-between gap-4 border-t border-line bg-panel p-5">
        <Cena produkt={produkt} />
        {strona ? (
          <Link
            href={`/sklep/${slug}`}
            aria-label={`Zobacz: ${produkt.nazwa}`}
            className={przycisk.obrys}
          >
            Zobacz
          </Link>
        ) : akcja.typ === "koszyk" ? (
          <PrzyciskKoszyka slug={slug} />
        ) : (
          <Link
            href={akcja.href}
            aria-label={`${akcja.tekst}: ${produkt.nazwa}`}
            className={przycisk.obrys}
          >
            {akcja.tekst}
          </Link>
        )}
      </div>
    </article>
  );
}
