"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";

import { PRZYCISK_OBRYS } from "@/components/panel/ui";
import { KAWALEK, MAKS_PLIK, rozmiarPliku } from "@/lib/pliki";
import { dodajKawalek, zacznijPlik, zakonczPlik } from "@/server/panel-pliki-actions";

const PRZERWANE = "Wgrywanie zostało przerwane. Spróbuj jeszcze raz.";

export default function PlikProduktu({
  produktId,
  plik,
}: {
  produktId: number;
  plik?: { nazwa: string; rozmiar: number; kiedy: string };
}) {
  const router = useRouter();
  const [procent, setProcent] = useState<number | null>(null);
  const [komunikat, setKomunikat] = useState<{ ok: boolean; tekst: string } | null>(null);

  async function wgraj(f: File): Promise<string | null> {
    if (!/\.pdf$/i.test(f.name)) return "Wybierz plik PDF.";
    if (f.size > MAKS_PLIK) return `Plik jest za duży, limit to ${rozmiarPliku(MAKS_PLIK)}.`;
    try {
      const id = await zacznijPlik(produktId, f.name, f.size);
      if (id === null) return PRZERWANE;
      const ile = Math.ceil(f.size / KAWALEK);
      for (let nr = 0; nr < ile; nr++) {
        const form = new FormData();
        form.set("kawalek", f.slice(nr * KAWALEK, (nr + 1) * KAWALEK));
        if (!(await dodajKawalek(id, nr, form))) return PRZERWANE;
        setProcent(Math.round(((nr + 1) / ile) * 100));
      }
      return await zakonczPlik(id);
    } catch {
      return PRZERWANE;
    }
  }

  return (
    <section className="max-w-[760px] space-y-4 rounded-xl border border-black/10 bg-white p-4 sm:p-6">
      <h2 className="text-xl font-bold">Plik dla klienta</h2>
      {plik ? (
        <p className="break-words">
          <strong>{plik.nazwa}</strong>{" "}
          <span className="text-sm text-muted">
            {rozmiarPliku(plik.rozmiar)}, wgrany {plik.kiedy}
          </span>
        </p>
      ) : (
        <p className="rounded-lg bg-amber-50 p-3 text-amber-950">
          Brak pliku. Po zakupie musisz wysłać e-book ręcznie.
        </p>
      )}
      <p className="text-sm text-muted">
        PDF idzie do klienta e-mailem od razu po opłaceniu. Nowy plik zastępuje poprzedni, także dla
        osób, które już kupiły.
      </p>
      <div className="flex flex-wrap items-center gap-4">
        <label
          className={`${PRZYCISK_OBRYS} inline-flex items-center focus-within:border-ink focus-within:ring-2 focus-within:ring-lime ${
            procent !== null ? "pointer-events-none opacity-60" : ""
          }`}
        >
          {plik ? "Zamień plik" : "Wybierz plik PDF"}
          <input
            type="file"
            accept="application/pdf,.pdf"
            disabled={procent !== null}
            className="sr-only"
            onChange={async (e) => {
              const pole = e.currentTarget;
              const f = pole.files?.[0];
              if (!f) return;
              setKomunikat(null);
              setProcent(0);
              const blad = await wgraj(f);
              pole.value = "";
              setProcent(null);
              setKomunikat(blad ? { ok: false, tekst: blad } : { ok: true, tekst: "Plik zapisany." });
              if (!blad) router.refresh();
            }}
          />
        </label>
        <p role="status" className={komunikat && !komunikat.ok ? "text-red-700" : ""}>
          {procent !== null ? `Wgrywam: ${procent}%` : komunikat?.tekst}
        </p>
      </div>
    </section>
  );
}
