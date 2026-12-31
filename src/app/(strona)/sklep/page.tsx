import type { Metadata } from "next";
import Oferta from "@/components/Oferta";
import { Pas, Sekcja, Wezwanie } from "@/components/ui";

const opis =
  "Konsultacje, szkolenia, podręczniki i narzędzia, które pomagają uporządkować sprzedaż i pracę zespołu.";

export const metadata: Metadata = { title: "Sklep", description: opis };

export default function Sklep() {
  return (
    <>
      <Pas tytul="Sklep" opis={opis} />
      <Sekcja>
        <Oferta />
      </Sekcja>
      <Wezwanie
        tytul="Nie wiesz, od czego zacząć?"
        przyciskTekst="Zapytaj o bezpłatną wycenę"
        href="/kontakt"
      />
    </>
  );
}
