import type { Metadata } from "next";
import StronaDokumentu from "@/components/StronaDokumentu";
import { regulamin } from "@/content/regulamin";
import { dokumentyGotowe } from "@/lib/dokumenty";

export const metadata: Metadata = {
  title: regulamin.tytul,
  description: regulamin.opis,
  robots: dokumentyGotowe ? undefined : { index: false, follow: false },
};

export default function Strona() {
  return <StronaDokumentu dokument={regulamin} />;
}
