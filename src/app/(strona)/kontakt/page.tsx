import type { Metadata } from "next";
import Kontakt from "@/components/Kontakt";
import { Kroki, Naglowek, Sekcja } from "@/components/ui";
import { znajdzProdukt } from "@/server/oferta";

export const metadata: Metadata = {
  title: "Kontakt",
  description: "Napisz albo zadzwoń. Ustalimy cel i zakres, a wycena jest bezpłatna.",
};

const coDalej = [
  { tytul: "Odpowiadam", opis: "Odzywam się w ciągu jednego dnia roboczego." },
  { tytul: "Rozmawiamy", opis: "Ustalamy cel i zakres. Wycena jest bezpłatna." },
  { tytul: "Wybieramy", opis: "Dobieramy konsultację, szkolenie albo narzędzie." },
  { tytul: "Działamy", opis: "Ustalamy termin i zaczynamy." },
];

export default async function StronaKontakt({
  searchParams,
}: {
  searchParams: Promise<{ temat?: string | string[] }>;
}) {
  const { temat } = await searchParams;
  const produkt = typeof temat === "string" ? await znajdzProdukt(temat) : undefined;

  return (
    <>
      <Kontakt
        key={produkt?.slug}
        naglowek="h1"
        tytul="Skontaktuj się"
        temat={produkt && { slug: produkt.slug, nazwa: produkt.nazwa }}
      />
      <Sekcja>
        <Naglowek>Co dalej po wysłaniu wiadomości</Naglowek>
        <Kroki lista={coDalej} />
      </Sekcja>
    </>
  );
}
