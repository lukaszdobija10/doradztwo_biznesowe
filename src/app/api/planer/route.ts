import type { NextRequest } from "next/server";
import { z } from "zod";

import { maBaze } from "@/lib/prisma";
import { pobierzUzytkownika } from "@/lib/sesja";
import { kartyPlanera, rokKarty, zapiszKarte } from "@/server/planer";

// Proxy celowo nie obejmuje tego adresu: odesłałoby wygasłą sesję na stronę
// logowania, a planer potrzebuje kodu 401, żeby zachować niezapisane wpisy.

const LIMIT = 500_000;

const Zapis = z.object({
  klucz: z.string().max(20),
  rev: z.int().min(0).max(1_000_000_000),
  dane: z.record(z.string(), z.unknown()),
});

const odpowiedz = (tresc: unknown, status = 200) =>
  Response.json(tresc, { status, headers: { "Cache-Control": "private, no-store" } });

const uzytkownik = async () => (maBaze() ? pobierzUzytkownika() : null);

export async function GET(request: NextRequest) {
  const kto = await uzytkownik();
  if (!kto) return odpowiedz({ blad: "Brak dostępu" }, 401);

  const rok = request.nextUrl.searchParams.get("rok") ?? "";
  if (rok === "wszystkie") return odpowiedz(await kartyPlanera(kto.id));
  if (!/^(0|\d{4})$/.test(rok)) return odpowiedz({ blad: "Nieprawidłowy rok" }, 400);
  return odpowiedz(await kartyPlanera(kto.id, Number(rok)));
}

export async function PUT(request: NextRequest) {
  const kto = await uzytkownik();
  if (!kto) return odpowiedz({ blad: "Brak dostępu" }, 401);

  const zrodlo = request.headers.get("sec-fetch-site");
  if (zrodlo && zrodlo !== "same-origin") return odpowiedz({ blad: "Obce źródło" }, 403);
  if (Number(request.headers.get("content-length")) > LIMIT) return odpowiedz({ blad: "Za duża karta" }, 413);

  const tresc = await request.text();
  if (tresc.length > LIMIT) return odpowiedz({ blad: "Za duża karta" }, 413);

  let json: unknown = null;
  try {
    json = JSON.parse(tresc);
  } catch {}
  const zapis = Zapis.safeParse(json);
  const rok = zapis.success ? rokKarty(zapis.data.klucz) : null;
  if (!zapis.success || rok === null) return odpowiedz({ blad: "Nieprawidłowa karta" }, 400);

  const { klucz, rev, dane } = zapis.data;
  const wynik = await zapiszKarte(kto.id, klucz, rok, rev, JSON.stringify(dane));
  return odpowiedz(wynik, "conflict" in wynik ? 409 : 200);
}
