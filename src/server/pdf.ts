import "server-only";

import { readFile } from "node:fs/promises";
import path from "node:path";

import { LOGO, zloz } from "../../public/gra2027/druk.js";

const plik = (nazwa: string) => readFile(path.join(process.cwd(), "public", "gra2027", nazwa));

/** PDF z kart albo planera, składany tym samym kodem co w przeglądarce. */
export async function zlozPdf(dok: Parameters<typeof zloz>[0]) {
  const [opis, f4, f7, logo] = await Promise.all(["druk.json", "druk-400.ttf", "druk-700.ttf", "druk-logo.jpg"].map(plik));
  const blob = zloz(
    dok,
    JSON.parse(opis.toString("utf8")),
    { 400: new Uint8Array(f4), 700: new Uint8Array(f7) },
    { ...LOGO, dane: new Uint8Array(logo) },
  );
  return Buffer.from(await blob.arrayBuffer());
}
