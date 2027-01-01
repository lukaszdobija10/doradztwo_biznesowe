import { createHash } from "node:crypto";
import { readFile } from "node:fs/promises";
import path from "node:path";

import { ADRES } from "@/lib/site";

/**
 * Karty do coachingu i autocoachingu „Za nami, przed nami”. Osobny dokument, jak
 * planer: własny arkusz stylów, bez nagłówka strony. Publiczne, bez logowania
 * i bez zapisu na serwerze: odpowiedzi zostają w przeglądarce (klucz ld-gra2027),
 * chyba że ktoś wyśle sobie podsumowanie e-mailem (`/api/karty`, też bez zapisu).
 */
export const dynamic = "force-static";

const PLIKI = ["app.css", "app.js", "sw.js", "druk.js", "druk.json"];

// Skrót treści w adresie, żeby po wdrożeniu nikt nie dostał starej wersji plików.
const policzWersje = async () => {
  const skrot = createHash("sha256");
  for (const plik of PLIKI) skrot.update(await readFile(path.join(process.cwd(), "public", "gra2027", plik)));
  return skrot.digest("hex").slice(0, 12);
};

const TYTUL = "Za nami, przed nami";
const OPIS = "Karty do coachingu i autocoachingu: 60 pytań, praca własna, sesja 1:1 i grupa.";

const TRESC = `<header id="top"><img src="/gra2027/logo.png" alt="Łukasz Dobija, doradztwo biznesowe"></header>
<main id="m">
<div id="v-start">
<div class="pas"><div class="tyt"><div><h1>Za nami,<br>przed nami</h1></div>
<svg viewBox="0 0 120 80" aria-hidden="true"><g fill="none" stroke="#5e6266" stroke-width="2"><path d="M60 1v21M5 47h110"/></g><g fill="none" stroke="#a3b5ae" stroke-width="2"><path d="M57 47 37 76M63 47l20 29"/><rect x="4" y="22" width="112" height="54" rx="16"/></g><path d="M60 53v5M60 64v8" stroke="#aadb17" stroke-width="2.5"/></svg></div>
<p class="wst">60 pytań do coachingu i autocoachingu, w 6 kategoriach.</p></div>
<section><h2>Jak pracujesz?</h2><div class="three" id="o-mode"></div><p class="s" id="mode-t" style="margin-top:8px"></p>
<div id="people"></div>
<h2>Jaki okres bierzesz pod uwagę?</h2><div class="three" id="o-per"></div>
<button class="go" data-a="begin" id="begin" style="margin-top:20px">Zacznij sesję</button>
<h2>Kategorie w talii</h2><div class="cat" id="cats"></div>
<h2>Czas na odpowiedź</h2><div class="wrap" id="o-time"></div>
<div id="grp"><h2>Pasy na osobę</h2><div class="wrap" id="o-passes"></div><h2>Kolejność osób</h2><div class="wrap" id="o-order"></div></div>
<h2>Przebieg sesji</h2><p>Odkryj kartę i odpowiedz. Przycisk „Pogłęb” dodaje pytanie, które prowadzi dalej. Po kilku kartach przejdź do Lustra, a sesję zamknij w zakładce Plan: siedem krótkich pytań Motywacji błyskawicznej prowadzi do następnego kroku.</p>
<button data-a="reset" class="rst" style="margin:24px 0 8px">Nowa sesja</button><p class="s">Usuwa z telefonu notatki i plan. Ustawienia zostają.</p>
<p class="s stopka">Odpowiedzi zostają w tej przeglądarce. Przez serwer przechodzą tylko wtedy, gdy wysyłasz podsumowanie e-mailem, i nie są tam zapisywane.<br><a href="/">lukaszdobija.pl</a></p>
</section></div>
<div id="v-gra" hidden style="height:100%"></div><div id="v-lustro" hidden style="height:100%"></div><div id="v-plan" hidden></div>
</main>
<nav id="nav" aria-label="Części sesji"><button data-v="start">Start</button><button data-v="gra">Karty</button><button data-v="lustro">Lustro</button><button data-v="plan">Plan</button></nav>`;

export async function GET() {
  const v = await policzWersje();
  const html = `<!DOCTYPE html>
<html lang="pl">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover">
<meta name="robots" content="noindex">
<meta name="theme-color" content="#000000">
<title>${TYTUL}</title>
<meta name="description" content="${OPIS}">
<meta property="og:title" content="${TYTUL}">
<meta property="og:description" content="${OPIS}">
<meta property="og:url" content="${ADRES}/gra2027">
<meta property="og:image" content="${ADRES}/gra2027/og.png">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="Karty ŁD">
<meta name="apple-mobile-web-app-status-bar-style" content="black-translucent">
<link rel="icon" href="/gra2027/icon-180.png">
<link rel="apple-touch-icon" href="/gra2027/icon-180.png">
<link rel="manifest" href="/gra2027/manifest.webmanifest">
<link rel="stylesheet" href="/gra2027/app.css?v=${v}">
</head>
<body data-wersja="${v}">
${TRESC}
<script src="/gra2027/app.js?v=${v}"></script>
</body>
</html>`;

  return new Response(html, {
    headers: {
      "Content-Type": "text/html; charset=utf-8",
      "Cache-Control": "public, max-age=0, must-revalidate",
      "X-Robots-Tag": "noindex",
      "Content-Security-Policy":
        "default-src 'none'; script-src 'self'; style-src 'self' 'unsafe-inline'; img-src 'self'; font-src 'self'; connect-src 'self'; manifest-src 'self'; worker-src 'self'; base-uri 'none'; form-action 'none'; frame-ancestors 'none'",
    },
  });
}
