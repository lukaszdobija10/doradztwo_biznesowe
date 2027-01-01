import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { dokumentyGotowe } from "@/lib/dokumenty";
import { ADRES } from "@/lib/site";
import { oferta } from "@/server/oferta";

export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection();
  const produkty = await oferta();
  return [
    "",
    "/o-mnie",
    "/sklep",
    ...produkty.filter((p) => p.strona).map((p) => `/sklep/${p.slug}`),
    "/narzedzia",
    "/kontakt",
    ...(dokumentyGotowe ? ["/regulamin", "/polityka-prywatnosci"] : []),
  ].map((s) => ({ url: ADRES + s }));
}
