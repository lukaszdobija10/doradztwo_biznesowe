import { naglowkiKart, stronaKart } from "@/server/karty";

/**
 * Publiczna próbka kart. Zalogowanego właściciela next.config.ts odsyła stąd
 * do pełnej wersji w panelu, a klient otwiera ją z linku zamówienia.
 */
export const dynamic = "force-static";

export async function GET() {
  return new Response(await stronaKart({ probka: true, manifest: "/gra2027/manifest.webmanifest" }), {
    headers: { ...naglowkiKart, "Cache-Control": "public, max-age=0, must-revalidate" },
  });
}
