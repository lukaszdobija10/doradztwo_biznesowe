import { redirect } from "next/navigation";

import { pobierzUzytkownika } from "@/lib/sesja";
import { naglowkiKart, stronaKart } from "@/server/karty";

/** Pełne karty dla właściciela, bez zamówienia. Działają też wtedy, gdy publicznie jest tylko próbka. */
export async function GET() {
  if (!(await pobierzUzytkownika())) redirect("/logowanie?powrot=/panel/karty");
  // Manifest jest plikiem publicznym, bo przeglądarka pobiera go bez ciasteczka logowania.
  const html = await stronaKart({ probka: false, manifest: "/gra2027/panel.webmanifest" });
  return new Response(html, { headers: { ...naglowkiKart, "Cache-Control": "private, no-store" } });
}
