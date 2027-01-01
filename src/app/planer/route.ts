import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import path from "node:path";

import { doKoszyka } from "@/lib/oferta";
import { SLUG_PLANERA } from "@/lib/planer";
import { ktoWPlanerze, przedluzSesje } from "@/server/klient";
import { znajdzProdukt } from "@/server/oferta";

/**
 * Planer jest osobnym dokumentem, a nie stroną w layoucie panelu: ma własny
 * arkusz stylów na całą szerokość okna i nie miesza się z Tailwindem.
 * Interfejs leży w public/planer, dane pobiera z /api/planer. Bez logowania
 * ten sam interfejs działa jako demo: przykładowe dane, bez zapisu (demo.js).
 */
// Moduł PDF jest wspólny z kartami /gra2027.
const PLIKI = ["planer/app.css", "planer/core.js", "planer/app.js", "planer/start.js", "planer/demo.js", "gra2027/druk.js"];

// Skrót treści w adresie sprawia, że po wdrożeniu CDN Hostingera i przeglądarka
// nie podadzą starej wersji plików.
let wersja: Promise<string> | undefined;
const policzWersje = async () => {
  const skrot = createHash("sha256");
  for (const plik of PLIKI) skrot.update(await readFile(path.join(process.cwd(), "public", plik)));
  return skrot.digest("hex").slice(0, 12);
};

// #stan pokazuje „Zapisano”, a demo niczego nie zapisuje.
const STYL_DEMO = `<style>
#stan{display:none}
#demo{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px 24px;padding:12px 24px;background:#aadb17;color:#0a1310}
#demo p{margin:0}#demo div{display:flex;align-items:center;gap:20px}#demo a{color:inherit;font-weight:700}
#demo .kup{background:#0a1310;color:#fff;border-radius:999px;padding:10px 20px;text-decoration:none}
@media print{#demo{display:none}}
</style>
`;
const pasekDemo = (kup: boolean) => `<div id="demo" role="region" aria-label="Wersja demonstracyjna"><p><b>Demo z przykładowymi danymi.</b> Klikaj i wpisuj, co chcesz. Po odświeżeniu strony wpisy znikną.</p><div><a href="/planer/logowanie">Zaloguj się</a>${kup ? `<a class="kup" href="/sklep/${SLUG_PLANERA}">Kup planer</a>` : `<a class="kup" href="/kontakt?temat=${SLUG_PLANERA}">Zapytaj o planer</a>`}</div></div>
`;

export async function GET() {
  const uzytkownik = await ktoWPlanerze();
  if (uzytkownik?.klient) await przedluzSesje();

  const v = await (wersja ??= policzWersje());
  const produkt = uzytkownik ? undefined : await znajdzProdukt(SLUG_PLANERA);
  const pasek = uzytkownik ? "" : pasekDemo(Boolean(produkt && doKoszyka(produkt)));
  const html = `<!DOCTYPE html>
<html lang="pl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow">
<meta name="theme-color" content="#000000">
<title>${uzytkownik ? "Planer" : "Planer: demo"}</title>
<link rel="icon" href="/favicon.ico">
<link rel="stylesheet" href="/planer/app.css?v=${v}">
${uzytkownik ? "" : STYL_DEMO}</head>
<body data-uzytkownik="${uzytkownik ? uzytkownik.id.replace(/[^\w-]/g, "") : "demo"}"${uzytkownik?.klient ? " data-klient" : ""}>
<div id="pasek"><div class="marka"><a class="sygnet" href="/" title="Strona główna" aria-label="Strona główna lukaszdobija.pl">ŁD</a><b>Planer<small>Łukasz Dobija</small></b><div id="rokwyb"></div></div><nav id="menu" aria-label="Widoki planera"></nav><div id="minikal" role="group" aria-label="Kalendarz"></div><div id="konto"></div></div>
<div id="zaslona"></div>
${pasek}<main id="widok"><p class="czekaj">Otwieram planer…</p></main>
<nav id="dol" aria-label="Najczęstsze widoki"></nav>
<div id="stan" class="stan" role="status"></div>
<div id="toast" role="status" hidden></div>
<script src="/planer/core.js?v=${v}"></script>
<script src="/planer/app.js?v=${v}"></script>
<script src="/planer/${uzytkownik ? "start" : "demo"}.js?v=${v}"></script>
</body>
</html>`;

  return new Response(html, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "private, no-store",
      "X-Robots-Tag": "noindex",
      "Content-Security-Policy":
        "default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self' data:; font-src 'self'; connect-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
    },
  });
}
