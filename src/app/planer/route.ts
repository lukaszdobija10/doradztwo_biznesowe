import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import path from "node:path";

import { redirect } from "next/navigation";

import { pobierzUzytkownika } from "@/lib/sesja";

/**
 * Planer jest osobnym dokumentem, a nie stroną w layoucie panelu: ma własny
 * arkusz stylów na całą szerokość okna i nie miesza się z Tailwindem.
 * Interfejs leży w public/planer, dane pobiera z /api/planer.
 */
// Moduł PDF jest wspólny z kartami /gra2027.
const PLIKI = ["planer/app.css", "planer/core.js", "planer/app.js", "planer/start.js", "gra2027/druk.js"];

// Skrót treści w adresie sprawia, że po wdrożeniu CDN Hostingera i przeglądarka
// nie podadzą starej wersji plików.
let wersja: Promise<string> | undefined;
const policzWersje = async () => {
  const skrot = createHash("sha256");
  for (const plik of PLIKI) skrot.update(await readFile(path.join(process.cwd(), "public", plik)));
  return skrot.digest("hex").slice(0, 12);
};

export async function GET() {
  const uzytkownik = await pobierzUzytkownika();
  if (!uzytkownik) redirect("/logowanie?powrot=/planer");

  const v = await (wersja ??= policzWersje());
  const html = `<!DOCTYPE html>
<html lang="pl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1">
<meta name="robots" content="noindex,nofollow">
<meta name="theme-color" content="#000000">
<title>Planer</title>
<link rel="icon" href="/favicon.ico">
<link rel="stylesheet" href="/planer/app.css?v=${v}">
</head>
<body data-uzytkownik="${uzytkownik.id.replace(/[^\w-]/g, "")}">
<div id="pasek"><div class="marka"><b class="sygnet" aria-hidden="true">ŁD</b><b>Planer<small>Łukasz Dobija</small></b><div id="rokwyb"></div></div><nav id="menu" aria-label="Widoki planera"></nav><div id="minikal" role="group" aria-label="Kalendarz"></div><div id="konto"></div></div>
<div id="zaslona"></div>
<main id="widok"><p class="czekaj">Otwieram planer…</p></main>
<nav id="dol" aria-label="Najczęstsze widoki"></nav>
<div id="stan" class="stan" role="status"></div>
<div id="toast" role="status" hidden></div>
<script src="/planer/core.js?v=${v}"></script>
<script src="/planer/app.js?v=${v}"></script>
<script src="/planer/start.js?v=${v}"></script>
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
