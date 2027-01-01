import type { Metadata } from "next";
import Link from "next/link";

import Status, { RODZAJ, STATUS } from "@/components/panel/StatusZamowienia";
import { Karta, Licznik, Pusto, Tytul, Wiersz } from "@/components/panel/ui";
import type { StatusZamowienia } from "@/generated/prisma/enums";
import { chwila, miesiac } from "@/lib/daty";
import { zlGr } from "@/lib/kwoty";
import { wymagajUzytkownika } from "@/lib/sesja";
import { numerZamowienia, sposoby } from "@/lib/sklep";
import { doObslugi, wplatyZeSklepu, zamowienia } from "@/server/dane";

export const metadata: Metadata = { title: "Zamówienia" };

export default async function Zamowienia({
  searchParams,
}: {
  searchParams: Promise<{ status?: string }>;
}) {
  await wymagajUzytkownika();
  const { status: wybrany } = await searchParams;
  const status = wybrany && wybrany in STATUS ? (wybrany as StatusZamowienia) : undefined;
  const m = miesiac();

  const [lista, czeka, wplaty] = await Promise.all([
    zamowienia(status),
    doObslugi(),
    wplatyZeSklepu(m.od, m.do),
  ]);
  const wlaczone = await sposoby();

  return (
    <div className="space-y-8">
      <Tytul opis="Zapytania, przelewy i płatności online ze strony.">Zamówienia</Tytul>

      <div className="grid grid-cols-2 gap-3 md:grid-cols-3">
        <Licznik wartosc={czeka} opis="do obsłużenia" wyroznij={czeka > 0} />
        <Licznik wartosc={zlGr(wplaty.suma)} opis={`wpłaty, ${m.nazwa}`} />
        <Licznik wartosc={wplaty.ile} opis={`opłaconych, ${m.nazwa}`} />
      </div>

      {wlaczone.length < 3 && (
        <p className="rounded-xl border border-amber-300 bg-amber-50 p-4 text-sm text-amber-950">
          W sklepie działa teraz: {wlaczone.join(", ")}. Przelew i płatności online włączysz
          w zmiennych środowiskowych na Hostingerze.
        </p>
      )}

      <nav aria-label="Filtr statusu" className="flex flex-wrap gap-2">
        {[["", "wszystkie"], ...Object.entries(STATUS)].map(([klucz, nazwa]) => (
          <Link
            key={klucz}
            href={klucz ? `/panel/zamowienia?status=${klucz}` : "/panel/zamowienia"}
            aria-current={(status ?? "") === klucz ? "page" : undefined}
            className={`flex min-h-10 items-center rounded-full border px-4 text-sm ${
              (status ?? "") === klucz ? "border-ink bg-ink text-white" : "border-black/20 bg-white hover:border-ink"
            }`}
          >
            {nazwa}
          </Link>
        ))}
      </nav>

      {lista.length === 0 ? (
        <Pusto>{status ? "Brak zamówień z tym statusem." : "Jeszcze żadnego zamówienia."}</Pusto>
      ) : (
        <Karta>
          <ul>
            {lista.map((z) => (
              <Wiersz key={z.id}>
                <div className="min-w-0 flex-1 basis-64">
                  <Link href={`/panel/zamowienia/${z.id}`} className="font-bold hover:underline">
                    {numerZamowienia(z.id)}, {z.imie}
                  </Link>
                  <p className="truncate text-sm text-muted">
                    {z.pozycje.map((p) => p.nazwa).join(", ") || "wiadomość z formularza"}
                  </p>
                </div>
                <span className="text-sm text-muted">{chwila(z.utworzone)}</span>
                <span className="text-sm text-muted">{RODZAJ[z.rodzaj]}</span>
                {z.bruttoGr > 0 && <strong className="whitespace-nowrap">{zlGr(z.bruttoGr)}</strong>}
                <Status status={z.status} />
              </Wiersz>
            ))}
          </ul>
        </Karta>
      )}
      {lista.length === 200 && (
        <p className="text-sm text-muted">Pokazuję 200 najnowszych. Starsze znajdziesz przez filtr statusu.</p>
      )}
    </div>
  );
}
