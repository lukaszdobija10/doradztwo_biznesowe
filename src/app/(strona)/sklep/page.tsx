import type { Metadata } from "next";
import { connection } from "next/server";
import Oferta from "@/components/Oferta";
import { Pas, Sekcja, Wezwanie } from "@/components/ui";
import { oferta } from "@/server/oferta";

const opis =
  "Konsultacje, szkolenia, e-booki i narzędzia, które pomagają uporządkować sprzedaż i pracę zespołu.";

export const metadata: Metadata = { title: "Sklep", description: opis };

export default async function Sklep() {
  // Zmiana w panelu ma być widoczna w sklepie od razu.
  await connection();
  return (
    <>
      <Pas tytul="Sklep" opis={opis} />
      <Sekcja>
        <Oferta produkty={await oferta()} />
      </Sekcja>
      <Wezwanie
        tytul="Nie wiesz, od czego zacząć?"
        przyciskTekst="Zapytaj o bezpłatną wycenę"
        href="/kontakt"
      />
    </>
  );
}
