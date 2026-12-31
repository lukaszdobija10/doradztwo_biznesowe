import type { MetadataRoute } from "next";
import { produkty } from "@/lib/oferta";

const ADRES = "https://lukaszdobija.pl";

export default function sitemap(): MetadataRoute.Sitemap {
  return [
    "",
    "/o-mnie",
    "/sklep",
    ...produkty.filter((p) => p.strona).map((p) => `/sklep/${p.slug}`),
    "/narzedzia",
    "/kontakt",
  ].map((s) => ({ url: ADRES + s }));
}
