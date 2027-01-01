import type { MetadataRoute } from "next";
import { ADRES } from "@/lib/site";

export default function robots(): MetadataRoute.Robots {
  return {
    rules: { userAgent: "*", allow: "/", disallow: ["/panel", "/planer", "/logowanie", "/zamowienie"] },
    sitemap: `${ADRES}/sitemap.xml`,
  };
}
