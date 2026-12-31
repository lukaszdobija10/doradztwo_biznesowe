import type { NextConfig } from "next";

const nextConfig: NextConfig = {
  // Adresy z poprzedniej wersji strony.
  async redirects() {
    return [
      { source: "/crm", destination: "/narzedzia#crm", permanent: false },
      { source: "/tip4me", destination: "/narzedzia#tip4me", permanent: false },
    ];
  },
};

export default nextConfig;
