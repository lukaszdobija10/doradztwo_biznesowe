// Karty działają bez sieci po pierwszym otwarciu. Wersję podaje app.js w adresie.
const V = new URL(self.location.href).searchParams.get("v");
const NAZWA = "gra2027-" + V;
const STRONA = "/gra2027";
const PLIKI = [
  STRONA,
  `/gra2027/app.css?v=${V}`,
  `/gra2027/app.js?v=${V}`,
  `/gra2027/druk.js?v=${V}`,
  "/gra2027/druk.json",
  "/gra2027/druk-400.ttf",
  "/gra2027/druk-700.ttf",
  "/gra2027/druk-logo.jpg",
  "/gra2027/logo.png",
  "/gra2027/roboto-latin-wght-normal.woff2",
  "/gra2027/roboto-latin-ext-wght-normal.woff2",
];

self.addEventListener("install", (e) => {
  e.waitUntil(caches.open(NAZWA).then((c) => c.addAll(PLIKI)).then(() => self.skipWaiting()));
});

self.addEventListener("activate", (e) => {
  // Tylko własne pamięci: pod tą samą domeną działa cała strona.
  e.waitUntil(
    caches.keys()
      .then((k) => Promise.all(k.filter((n) => n.startsWith("gra2027-") && n !== NAZWA).map((n) => caches.delete(n))))
      .then(() => self.clients.claim()),
  );
});

self.addEventListener("fetch", (e) => {
  const u = new URL(e.request.url);
  if (e.request.method !== "GET" || u.origin !== self.location.origin) return;
  if (u.pathname === STRONA) {
    e.respondWith(fetch(e.request).catch(() => caches.match(STRONA)));
  } else if (u.pathname.startsWith(STRONA + "/")) {
    e.respondWith(caches.match(e.request).then((r) => r || fetch(e.request)));
  }
});
