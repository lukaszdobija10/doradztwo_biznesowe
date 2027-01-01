import { readFile } from "node:fs/promises";
import path from "node:path";

/** Manifest z adresem zamówienia. Nie zdradza, czy takie zamówienie istnieje. */
export async function GET(_request: Request, { params }: { params: Promise<{ token: string }> }) {
  const { token } = await params;
  if (!/^[\w-]{1,64}$/.test(token)) return new Response(null, { status: 404 });
  const adres = `/zamowienie/${token}/karty`;
  const wzor = JSON.parse(await readFile(path.join(process.cwd(), "public", "gra2027", "manifest.webmanifest"), "utf8"));
  return Response.json(
    { ...wzor, id: adres, start_url: adres, scope: adres },
    { headers: { "Content-Type": "application/manifest+json", "Cache-Control": "private, no-store" } },
  );
}
