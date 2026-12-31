import type { Metadata } from "next";
import WidokKoszyka from "@/components/WidokKoszyka";
import { Pas, Sekcja } from "@/components/ui";

export const metadata: Metadata = { title: "Koszyk", robots: { index: false } };

export default function StronaKoszyka() {
  return (
    <>
      <Pas tytul="Koszyk" />
      <Sekcja>
        <WidokKoszyka />
      </Sekcja>
    </>
  );
}
