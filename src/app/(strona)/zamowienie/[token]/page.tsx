import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Pas, Sekcja, przycisk } from "@/components/ui";
import { zlGr } from "@/lib/kwoty";
import { maBaze } from "@/lib/prisma";
import { daneDoPrzelewu, numerZamowienia } from "@/lib/sklep";
import { kontakt } from "@/lib/site";
import { zaplac } from "@/server/zamowienie-actions";
import { maKarty, maPlaner, plikiZamowienia, sprawdzPlatnosc, zamowieniePoTokenie } from "@/server/zamowienia";

export const metadata: Metadata = {
  title: "Zamówienie",
  robots: { index: false, follow: false },
  referrer: "no-referrer",
};

export default async function StronaZamowienia({
  params,
  searchParams,
}: {
  params: Promise<{ token: string }>;
  searchParams: Promise<{ platnosc?: string }>;
}) {
  const [{ token }, { platnosc }] = await Promise.all([params, searchParams]);
  if (!maBaze()) notFound();

  let z = await zamowieniePoTokenie(token);
  // Zapytania nie mają strony; potwierdzenie widać od razu w formularzu.
  if (!z || z.rodzaj === "ZAPYTANIE") notFound();
  if (await sprawdzPlatnosc(z)) z = (await zamowieniePoTokenie(token))!;

  const pliki = await plikiZamowienia(z);
  const karty = maKarty(z);
  const czeka = z.status === "OCZEKUJE";
  const przelew = daneDoPrzelewu(z.id);
  const opis = {
    NOWE: "Zamówienie przyjęte.",
    OCZEKUJE:
      z.rodzaj === "PRZELEW"
        ? "Zamówienie przyjęte. Zrealizuję je, gdy wpłynie przelew."
        : "Zamówienie przyjęte, czekam na potwierdzenie płatności.",
    OPLACONE: "Płatność dotarła. Zamówienie jest w realizacji.",
    ZREALIZOWANE: "Zamówienie zrealizowane. Dziękuję.",
    ANULOWANE: "Zamówienie anulowane.",
  }[z.status];

  return (
    <>
      <Pas tytul={`Zamówienie ${numerZamowienia(z.id)}`} opis={opis} />
      <Sekcja>
        <div className="grid items-start gap-x-16 gap-y-12 lg:grid-cols-2">
          <div>
            <ul>
              {z.pozycje.map((p) => (
                <li key={p.id} className="flex justify-between gap-6 border-t border-line py-4 text-lg">
                  <span>{p.nazwa}</span>
                  <strong className="whitespace-nowrap">{zlGr(p.bruttoGr)}</strong>
                </li>
              ))}
            </ul>
            <p className="flex justify-between gap-6 border-t-2 border-ink py-4 text-lg">
              <span>Razem z VAT</span>
              <strong className="text-2xl">{zlGr(z.bruttoGr)}</strong>
            </p>
          </div>

          <div className="flex flex-col items-start gap-5">
            {czeka && z.rodzaj === "PRZELEW" && (
              <dl className="grid w-full gap-4 rounded-lg bg-panel p-6">
                {[
                  ["Odbiorca", przelew.odbiorca],
                  ["Numer konta", przelew.konto],
                  ["Kwota", zlGr(z.bruttoGr)],
                  ["Tytuł przelewu", przelew.tytul],
                ].map(([nazwa, wartosc]) => (
                  <div key={nazwa}>
                    <dt className="text-sm text-muted">{nazwa}</dt>
                    <dd className="text-lg font-bold break-words">{wartosc}</dd>
                  </div>
                ))}
              </dl>
            )}
            {czeka && z.rodzaj === "ONLINE" && (
              <form action={zaplac.bind(null, token)} className="flex flex-col items-start gap-4">
                {platnosc === "blad" && (
                  <p role="alert" className="text-[#b3261e]">
                    Nie udało się otworzyć płatności. Spróbuj jeszcze raz za chwilę.
                  </p>
                )}
                <button type="submit" className={przycisk.limonka}>
                  Zapłać {zlGr(z.bruttoGr)}
                </button>
                <p className="text-muted">Jeśli już płacisz, odśwież stronę za chwilę.</p>
              </form>
            )}
            {karty && (
              <>
                <a href={`/zamowienie/${token}/karty`} className={przycisk.limonka}>
                  Otwórz karty
                </a>
                {z.wyslaneO && pliki.length === 0 && (
                  <p>
                    Ten link wysłałem też na adres <strong className="break-words">{z.email}</strong>. Jeśli go
                    nie widzisz, sprawdź folder ze spamem.
                  </p>
                )}
              </>
            )}
            {maPlaner(z) && (
              // Bez linku, który od razu loguje: adres w zamówieniu mógł wpisać ktoś obcy.
              <div className="flex flex-col items-start gap-4">
                <p>
                  Link do planera wysyłam na adres <strong className="break-words">{z.email}</strong>. Jeśli go
                  nie widzisz, sprawdź folder ze spamem albo poproś o nowy.
                </p>
                <a href="/planer/logowanie" className={przycisk.limonka}>
                  Zaloguj się do planera
                </a>
              </div>
            )}
            {pliki.map((p) => (
              <a key={p.slug} href={`/zamowienie/${token}/plik/${p.slug}`} download className={przycisk.limonka}>
                Pobierz: {z.pozycje.find((x) => x.slug === p.slug)?.nazwa}
              </a>
            ))}
            {pliki.length > 0 && z.wyslaneO && (
              <p>
                Plik wysłałem też na adres <strong className="break-words">{z.email}</strong>. Jeśli go
                nie widzisz, sprawdź folder ze spamem.
              </p>
            )}
            <p className="text-muted">
              Szczegóły wysyłam też e-mailem. Pytania: {kontakt.telefon} lub {kontakt.email}.
            </p>
          </div>
        </div>
      </Sekcja>
    </>
  );
}
