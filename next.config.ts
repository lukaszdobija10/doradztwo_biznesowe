import type { NextConfig } from "next";

const panel = process.env.PANEL_URL?.replace(/\/$/, "");

const nextConfig: NextConfig = {
  expireTime: 120,
  async headers() {
    return [
      {
        // Karty leżą pod /gra2027 (bez ukośnika), a skrypt pod /gra2027/sw.js:
        // bez tego nagłówka przeglądarka nie pozwoli mu obsłużyć strony.
        source: "/gra2027/sw.js",
        headers: [
          { key: "Service-Worker-Allowed", value: "/gra2027" },
          { key: "Cache-Control", value: "no-cache" },
        ],
      },
    ];
  },
  async redirects() {
    return [
      // Adresy z poprzedniej wersji strony.
      { source: "/crm", destination: "/narzedzia#crm", permanent: false },
      { source: "/tip4me", destination: "/narzedzia#tip4me", permanent: false },
      ...[
        "podrecznik-zarzadzania",
        "podrecznik-sprzedazy",
        "konsultacja-biznesowa",
        "szkolenie-zarzadzanie",
        "szkolenie-sprzedaz",
      ].map((slug) => ({ source: `/${slug}`, destination: `/sklep/${slug}`, permanent: true })),
      ...["/blog-list", "/blog-post", "/blog-post:numer(\\d+)"].map((source) => ({
        source,
        destination: "/",
        permanent: false,
      })),
      // Panel na osobnym serwerze: tutaj nie ma ani bazy, ani logowania.
      ...(panel
        ? ["/panel", "/panel/:sciezka*", "/planer", "/logowanie", "/api/auth/:sciezka*"].map((source) => ({
            source,
            destination: `${panel}/panel`,
            permanent: false,
          }))
        : []),
    ];
  },
};

export default nextConfig;
