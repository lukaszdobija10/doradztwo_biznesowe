import type { MetadataRoute } from "next";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/panel", "/logowanie"] },
    sitemap: "https://lukaszdobija.pl/sitemap.xml",
  };
}
