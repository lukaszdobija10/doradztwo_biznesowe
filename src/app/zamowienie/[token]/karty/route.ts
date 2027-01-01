import { maBaze } from "@/lib/prisma";
import { naglowkiKart, stronaKart } from "@/server/karty";
import { maKarty, zamowieniePoTokenie } from "@/server/zamowienia";

/** Pełna wersja kart. Dostęp daje losowy klucz opłaconego zamówienia z e-maila. */
export async function GET(_request: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  // Lokalnie nie ma bazy, a wygląd trzeba gdzieś obejrzeć. Na produkcji ten warunek nie istnieje.
  const podglad = process.env.NODE_ENV === "development" && token === "podglad";
  const zamowienie = !podglad && maBaze() ? await zamowieniePoTokenie(token) : null;
  if (!podglad && !(zamowienie && maKarty(zamowienie))) {
    return new Response("Ten link do kart nie działa. Otwórz go z e-maila po zakupie albo napisz do mnie.", {
      status: 404,
      headers: { "Content-Type": "text/plain; charset=utf-8", "Cache-Control": "no-store", "X-Robots-Tag": "noindex" },
    });
  }
  const html = await stronaKart({ probka: false, manifest: `/zamowienie/${token}/karty/manifest.webmanifest` });
  return new Response(html, {
    headers: { ...naglowkiKart, "Cache-Control": "private, no-store", "Referrer-Policy": "no-referrer" },
  });
}
