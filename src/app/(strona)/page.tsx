import Image from "next/image";
import Link from "next/link";
import { connection } from "next/server";
import Kontakt from "@/components/Kontakt";
import Oferta from "@/components/Oferta";
import ProductCard from "@/components/ProductCard";
import {
  Akordeon,
  Hero,
  KONTENER,
  Kroki,
  Naglowek,
  Sekcja,
  Wezwanie,
  przycisk,
} from "@/components/ui";
import { kroki, marki, opinie, pytania } from "@/lib/site";
import { oferta } from "@/server/oferta";

const polowa = Math.ceil(pytania.length / 2);

export default async function Start() {
  // Zmiana w panelu ma być widoczna od razu.
  await connection();
  const produkty = await oferta();
  const ebooki = produkty.filter((p) => ["ebooki", "karty", "planer", "cyfryzacja"].includes(p.kategoria));

  return (
    <>
      <Hero
        tytul="Twoja droga do sukcesu zaczyna się dzisiaj."
        opis="Pomagam właścicielom firm i menedżerom uporządkować proces sprzedaży, kanał e-commerce i sposób pracy zespołu, tak, żeby wynik był powtarzalny."
        przyciskTekst="Zobacz zakres współpracy"
        href="#oferta"
        zdjecie="/img/hero.jpg"
        alt="Łukasz Dobija w ciemnej marynarce i białej koszuli"
        kadr="50% 40%"
      />

      <Link href="/sklep" className="block border-b border-line bg-panel">
        <span
          className={`${KONTENER} flex min-h-20 flex-wrap items-center justify-between gap-x-6 gap-y-2 py-4 text-lg`}
        >
          <span>Konsultacje, szkolenia, e-booki i narzędzia</span>
          <strong className="underline underline-offset-4">Zobacz całą ofertę</strong>
        </span>
      </Link>

      <Sekcja id="oferta">
        <Oferta produkty={produkty} tytul="Konsultacje i szkolenia" tylko={["doradztwo", "szkolenia"]} />
      </Sekcja>

      {ebooki.length > 0 && (
        <Sekcja tlo="panel">
          <Naglowek>E-booki i narzędzia</Naglowek>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {ebooki.map((p) => (
              <ProductCard key={p.slug} produkt={p} />
            ))}
          </div>
          <div>
            <Link href="/sklep" className={przycisk.obrys}>
              Pokaż wszystkie produkty
            </Link>
          </div>
        </Sekcja>
      )}

      <Sekcja tlo="grafit">
        <Naglowek>Doświadczenie z praktyki</Naglowek>
        <p className="max-w-[720px] text-lg">
          Łączę zarządzanie, psychologię biznesu, marketing i doświadczenie operacyjne, żeby
          dostarczać rozwiązania, które działają, a nie tylko dobrze wyglądają na prezentacji.
        </p>
        <ul className="grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-5">
          {marki.map((m) => (
            <li
              key={m.nazwa}
              className="flex h-28 items-center justify-center overflow-hidden rounded-lg bg-white p-5"
            >
              <Image
                src={m.src}
                alt={m.nazwa}
                width={180}
                height={72}
                className="max-h-16 w-auto max-w-full object-contain"
                style={{ scale: m.skala }}
              />
            </li>
          ))}
        </ul>
        <div>
          <Link
            href="/o-mnie"
            className="inline-flex min-h-11 items-center font-bold underline underline-offset-4 hover:text-lime"
          >
            Poznaj moją drogę
          </Link>
        </div>
      </Sekcja>

      <Sekcja>
        <Naglowek>Jak wygląda współpraca</Naglowek>
        <Kroki lista={kroki} />
      </Sekcja>

      <Wezwanie
        tytul="Kluczem do rozwoju firmy są ludzie i ich sposób działania."
        przyciskTekst="Zarezerwuj konsultację"
        href="/sklep/konsultacja-biznesowa"
      />

      <Sekcja tlo="panel">
        <Naglowek>Najczęściej zadawane pytania</Naglowek>
        <div className="flex flex-col gap-x-6 gap-y-4 lg:flex-row">
          <Akordeon lista={pytania.slice(0, polowa)} />
          <Akordeon lista={pytania.slice(polowa)} />
        </div>
      </Sekcja>

      {opinie.length > 0 && (
        <Sekcja>
          <Naglowek>Opinie klientów</Naglowek>
          <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
            {opinie.map((o) => (
              <figure
                key={o.autor + o.tresc}
                className="flex flex-col gap-6 rounded-lg border border-line p-6"
              >
                <blockquote className="text-lg">{o.tresc}</blockquote>
                <figcaption className="text-sm text-muted">
                  {[o.autor, o.firma].filter(Boolean).join(", ")}
                </figcaption>
              </figure>
            ))}
          </div>
        </Sekcja>
      )}

      <Kontakt />
    </>
  );
}
