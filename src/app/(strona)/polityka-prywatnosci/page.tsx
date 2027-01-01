import type { Metadata } from "next";
import StronaDokumentu from "@/components/StronaDokumentu";
import { prywatnosc } from "@/content/prywatnosc";
import { dokumentyGotowe } from "@/lib/dokumenty";

export const metadata: Metadata = {
  title: prywatnosc.tytul,
  description: prywatnosc.opis,
  robots: dokumentyGotowe ? undefined : { index: false, follow: false },
};

export default function Strona() {
  return <StronaDokumentu dokument={prywatnosc} />;
}
