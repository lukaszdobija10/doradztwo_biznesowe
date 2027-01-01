import type { Metadata } from "next";
import { notFound } from "next/navigation";

import Status, { RODZAJ } from "@/components/panel/StatusZamowienia";
import Usun from "@/components/panel/Usun";
import WyslijPonownie from "@/components/panel/WyslijPonownie";
import { Karta, POLE, PRZYCISK, PRZYCISK_OBRYS, Powrot, Sekcja, Tytul, Wiersz } from "@/components/panel/ui";
import { chwila } from "@/lib/daty";
import { zlGr } from "@/lib/kwoty";
import { wymagajUzytkownika } from "@/lib/sesja";
import { numerZamowienia } from "@/lib/sklep";
import { zamowienie } from "@/server/dane";
import { maKarty, maPlaner, plikiZamowienia } from "@/server/zamowienia";
import {
  potwierdzWplate,
  usunZamowienie,
  wyslijPonownie,
  zapiszNotatkeZamowienia,
  zmienStatus,
} from "@/server/panel-zamowienia-actions";

export const metadata: Metadata = { title: "Zamówienie" };

export default async function Zamowienie({ params }: { params: Promise<{ id: string }> }) {
  await wymagajUzytkownika();
  const { id } = await params;
  const z = /^\d{1,9}$/.test(id) ? await zamowienie(Number(id)) : null;
  if (!z) notFound();

  const testowe = Boolean(z.stripeSesja?.startsWith("cs_test_"));
  const pliki = await plikiZamowienia(z);
  const numer = numerZamowienia(z.id);
  const zamkniete = z.status === "ZREALIZOWANE" || z.status === "ANULOWANE";
  const dane: [string, React.ReactNode][] = [
    ["Klient", z.imie],
    ["E-mail", <a key="e" className="underline" href={`mailto:${z.email}?subject=${encodeURIComponent(numer)}`}>{z.email}</a>],
    ["Kupujący", z.rodzaj !== "ZAPYTANIE" && (z.firma ? "firma" : "osoba prywatna")],
    ["Faktura na", z.firma],
    ["NIP", z.nip],
    ["Adres do faktury", z.adresFirmy],
    ["Sposób", testowe ? `${RODZAJ[z.rodzaj]}, próba w trybie testowym` : RODZAJ[z.rodzaj]],
    ["Złożone", chwila(z.utworzone)],
    ["Opłacone", z.oplaconeO && chwila(z.oplaconeO)],
    ["Zrealizowane", z.zrealizowaneO && chwila(z.zrealizowaneO)],
    ["Regulamin zaakceptowany", z.regulaminO && chwila(z.regulaminO)],
    ["Zgoda na dostarczenie przed 14 dniami", z.cyfroweO && chwila(z.cyfroweO)],
    ["Płatność Stripe", z.stripePlatnosc],
  ];

  return (
    <div className="space-y-8">
      <div className="space-y-3">
        <Powrot href="/panel/zamowienia">Wszystkie zamówienia</Powrot>
        <div className="flex flex-wrap items-center gap-4">
          <Tytul>{numer}</Tytul>
          <Status status={z.status} />
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3">
        {!z.oplaconeO && z.bruttoGr > 0 && z.status !== "ANULOWANE" && (
          <form action={potwierdzWplate.bind(null, z.id)}>
            <button type="submit" className={PRZYCISK}>
              Potwierdź wpłatę i wyślij e-mail
            </button>
          </form>
        )}
        {!zamkniete && (
          <form action={zmienStatus.bind(null, z.id, "ZREALIZOWANE")}>
            <button type="submit" className={z.oplaconeO || z.bruttoGr === 0 ? PRZYCISK : PRZYCISK_OBRYS}>
              Oznacz jako zrealizowane
            </button>
          </form>
        )}
        {!zamkniete && (
          <form action={zmienStatus.bind(null, z.id, "ANULOWANE")}>
            <button type="submit" className={PRZYCISK_OBRYS}>
              Anuluj
            </button>
          </form>
        )}
        {zamkniete && (
          <form action={zmienStatus.bind(null, z.id, "PRZYWROC")}>
            <button type="submit" className={PRZYCISK_OBRYS}>
              Cofnij do obsługi
            </button>
          </form>
        )}
        {(testowe || (!z.oplaconeO && (z.rodzaj === "ZAPYTANIE" || z.status === "ANULOWANE"))) && (
          <Usun akcja={usunZamowienie.bind(null, z.id)} nazwa={`${numer} z danymi klienta`} tekst="Usuń" />
        )}
      </div>
      {z.status === "ANULOWANE" && z.oplaconeO && (
        <p className="text-sm text-muted">
          To zamówienie było opłacone. Zwrot pieniędzy robisz osobno, w banku albo w Stripe.
        </p>
      )}

      <div className="grid gap-8 lg:grid-cols-2 lg:gap-6">
        <div className="min-w-0 space-y-8">
          {z.pozycje.length > 0 && (
            <Sekcja tytul="Produkty">
              <Karta>
                <ul>
                  {z.pozycje.map((p) => (
                    <Wiersz key={p.id}>
                      <span className="min-w-0 flex-1">{p.nazwa}</span>
                      <span className="whitespace-nowrap">{zlGr(p.bruttoGr)}</span>
                    </Wiersz>
                  ))}
                  <Wiersz>
                    <span className="flex-1">
                      Razem brutto <span className="text-sm text-muted">({zlGr(z.nettoGr)} netto)</span>
                    </span>
                    <strong className="whitespace-nowrap">{zlGr(z.bruttoGr)}</strong>
                  </Wiersz>
                </ul>
              </Karta>
            </Sekcja>
          )}
          {z.wiadomosc && (
            <Sekcja tytul="Wiadomość">
              <p className="rounded-xl border border-black/10 bg-white p-4 break-words whitespace-pre-wrap">
                {z.wiadomosc}
              </p>
            </Sekcja>
          )}
          {(pliki.length > 0 || maKarty(z) || maPlaner(z)) && (
            <Sekcja tytul={[pliki.length > 0 && "E-book", maKarty(z) && "Karty", maPlaner(z) && "Planer"].filter(Boolean).join(", ")}>
              <WyslijPonownie
                akcja={wyslijPonownie.bind(null, z.id)}
                email={z.email}
                wyslane={z.wyslaneO ? chwila(z.wyslaneO) : undefined}
              />
            </Sekcja>
          )}
          <Sekcja tytul="Twoja notatka">
            <form action={zapiszNotatkeZamowienia.bind(null, z.id)} className="flex flex-col items-start gap-3">
              <textarea
                name="notatka"
                rows={4}
                maxLength={5000}
                defaultValue={z.notatka ?? ""}
                aria-label="Notatka do zamówienia"
                placeholder="Klient tego nie widzi"
                className={`${POLE} h-auto w-full`}
              />
              <button type="submit" className={PRZYCISK_OBRYS}>
                Zapisz notatkę
              </button>
            </form>
          </Sekcja>
        </div>

        <Sekcja tytul="Dane">
          <dl className="rounded-xl border border-black/10 bg-white px-4">
            {dane
              .filter(([, wartosc]) => wartosc)
              .map(([nazwa, wartosc]) => (
                <div key={nazwa} className="border-b border-black/5 py-3 last:border-0">
                  <dt className="text-sm text-muted">{nazwa}</dt>
                  <dd className="break-words">{wartosc}</dd>
                </div>
              ))}
          </dl>
        </Sekcja>
      </div>
    </div>
  );
}
