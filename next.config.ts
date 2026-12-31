import type { NextConfig } from "next";

const panel = process.env.PANEL_URL?.replace(/\/$/, "");

const nextConfig: NextConfig = {
  expireTime: 120,
  async redirects() {
    return [
      // Adresy z poprzedniej wersji strony.
      { source: "/crm", destination: "/narzedzia#crm", permanent: false },
      { source: "/tip4me", destination: "/narzedzia#tip4me", permanent: false },
      // Panel na osobnym serwerze: tutaj nie ma ani bazy, ani logowania.
      ...(panel
        ? ["/panel", "/panel/:sciezka*", "/logowanie", "/api/auth/:sciezka*"].map((source) => ({
            source,
            destination: `${panel}/panel`,
            permanent: false,
          }))
        : []),
    ];
  },
};

export default nextConfig;
