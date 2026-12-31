import type { Metadata } from "next";
import Image from "next/image";
import { Hero, ListaPunktow, Naglowek, Sekcja, Wezwanie } from "@/components/ui";

export const metadata: Metadata = {
  title: "O mnie",
  description:
    "Łukasz Dobija: doświadczenie w sprzedaży, obsłudze klienta i zarządzaniu zespołami, edukacja i szkolenia.",
};

const doswiadczenie = [
  ["10.2024 – obecnie", "Konsultant, dyrektor sprzedaży e-commerce", "Moris, ŁDDB"],
  ["07.2022 – 09.2024", "Menedżer zespołu sprzedaży", "Superauto"],
  ["12.2021 – 06.2022", "Kierownik działu obsługi klienta", "Link Mobility"],
  ["08.2015 – 11.2021", "Kierownik zespołu sprzedaży", "UPC Polska"],
  ["01.2013 – 07.2015", "Kierownik salonu Orange", "Orange Polska"],
  ["04.2010 – 01.2013", "Konsultant ds. obsługi klienta", "Orange Polska"],
];

const edukacja = [
  { tytul: "Negocjacje w biznesie", opis: "Akademia WSB, 10.2025 – 06.2026" },
  {
    tytul: "Business Development. Coaching, konsulting, mentoring",
    opis: "Akademia WSB, 10.2024 – 06.2025",
  },
  {
    tytul: "Zarządzanie, sprzedaż i marketing",
    opis: "Uniwersytet WSB MERITO, 10.2020 – 07.2023",
  },
];

const kursy = [
  { tytul: "Master Class Sales Leaders Academy", opis: "Brian Tracy International" },
  {
    tytul:
      "Machina B2B, lead generation, prospecting i sprzedaż, strategia i procesy, zarządzanie zespołem",
    opis: "Sell Wise, Szymon Negacz",
  },
];

const galeria = [
  { src: "/img/g1.jpg", w: 1600, h: 1200, alt: "Grupa z dyplomami na tle ścianki Akademii WSB" },
  { src: "/img/g2.jpg", w: 1536, h: 2048, alt: "Wręczenie dyplomu w sali szkoleniowej" },
  { src: "/img/g3.jpg", w: 1600, h: 1200, alt: "Zespół z symbolicznym czekiem, nagrodą dla Łukasza Dobii" },
  { src: "/img/g4.jpg", w: 1600, h: 1108, alt: "Laureaci z wyróżnieniami na scenie" },
  { src: "/img/g5.jpg", w: 1600, h: 2133, alt: "Dyplom dla Łukasza Dobii" },
];

export default function OMnie() {
  return (
    <>
      <Hero
        tytul="Wierzę, że kluczem do rozwoju firmy są ludzie."
        opis="Specjalizuję się w doradztwie opartym na realnej praktyce. Wspieram firmy w budowaniu procesów sprzedaży, rozwijaniu e-commerce i tworzeniu zespołów, które dowożą wyniki."
        przyciskTekst="Porozmawiajmy"
        href="/kontakt"
        zdjecie="/img/o-mnie-hero.jpg"
        alt="Łukasz Dobija ze skrzyżowanymi rękami na tle drewnianej ściany"
        kadr="50% 55%"
      />

      <Sekcja>
        <Naglowek>Doświadczenie</Naglowek>
        <ul>
          {doswiadczenie.map(([okres, stanowisko, firma]) => (
            <li
              key={okres}
              className="flex flex-col gap-x-10 gap-y-1 border-t border-line py-5 sm:flex-row"
            >
              <span className="w-[200px] shrink-0 text-muted">{okres}</span>
              <div>
                <h3 className="text-xl font-bold">{stanowisko}</h3>
                <p>{firma}</p>
              </div>
            </li>
          ))}
        </ul>
      </Sekcja>

      <Sekcja tlo="panel">
        <div className="grid gap-x-20 gap-y-16 lg:grid-cols-2">
          <div className="flex flex-col gap-8">
            <Naglowek>Edukacja</Naglowek>
            <ListaPunktow punkty={edukacja} />
          </div>
          <div className="flex flex-col gap-8">
            <Naglowek>Szkolenia i kursy</Naglowek>
            <ListaPunktow punkty={kursy} />
          </div>
        </div>
      </Sekcja>

      <Sekcja>
        <Naglowek>Na zdjęciach</Naglowek>
        <div className="columns-1 gap-4 sm:columns-2 lg:columns-3">
          {galeria.map((f) => (
            <Image
              key={f.src}
              src={f.src}
              alt={f.alt}
              width={f.w}
              height={f.h}
              sizes="(min-width: 1024px) 400px, (min-width: 640px) 50vw, 100vw"
              className="mb-4 w-full"
            />
          ))}
        </div>
      </Sekcja>

      <Wezwanie
        tytul="Sprawdźmy, co dziś hamuje Twoją firmę."
        przyciskTekst="Zarezerwuj konsultację"
        href="/sklep/konsultacja-biznesowa"
      />
    </>
  );
}
