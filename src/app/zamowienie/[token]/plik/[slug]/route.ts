import { maBaze } from "@/lib/prisma";
import { kawalkiPliku } from "@/server/pliki";
import { plikiZamowienia, zamowieniePoTokenie } from "@/server/zamowienia";

/** Pobranie kupionego e-booka. Dostęp daje losowy klucz zamówienia z e-maila. */
export async function GET(
  _request: Request,
  { params }: { params: Promise<{ token: string; slug: string }> },
) {
  const { token, slug } = await params;
  const zamowienie = maBaze() ? await zamowieniePoTokenie(token) : null;
  const plik = zamowienie && (await plikiZamowienia(zamowienie)).find((p) => p.slug === slug);
  if (!plik) return new Response("Nie ma takiego pliku.", { status: 404 });

  const kawalki = kawalkiPliku(plik.id);
  const strumien = new ReadableStream<Uint8Array>({
    async pull(c) {
      const { value, done } = await kawalki.next();
      if (done) c.close();
      else c.enqueue(value);
    },
  });
  return new Response(strumien, {
    headers: {
      "Content-Type": "application/pdf",
      "Content-Length": String(plik.rozmiar),
      "Content-Disposition": `attachment; filename="${slug}.pdf"; filename*=UTF-8''${encodeURIComponent(plik.nazwa).replace(/['()*]/g, (z) => `%${z.charCodeAt(0).toString(16)}`)}`,
      "Cache-Control": "private, no-store",
      "X-Robots-Tag": "noindex",
    },
  });
}
