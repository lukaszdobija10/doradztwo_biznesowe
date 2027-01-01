"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import ContactForm from "@/components/ContactForm";
import FormularzZamowienia from "@/components/FormularzZamowienia";
import { useKoszyk } from "@/components/Koszyk";
import { przycisk } from "@/components/ui";
import { brutto, coCyfrowe, mozeZaplacic, sumaBrutto, sumaNetto, zgodaCyfrowa, zl, type Produkt } from "@/lib/oferta";

type Sposob = "zapytanie" | "przelew" | "online";

const OPIS: Record<Sposob, { nazwa: string; opis: string }> = {
  online: { nazwa: "Płatność online", opis: "Płacisz od razu, na przykład BLIK-iem lub kartą." },
  przelew: { nazwa: "Przelew", opis: "Dostajesz dane do przelewu, realizacja po wpłacie." },
  zapytanie: { nazwa: "Zapytanie", opis: "Nic nie płacisz. Odpisuję i ustalamy szczegóły." },
};

export default function WidokKoszyka({
  produkty,
  sposoby,
  regulamin,
  test,
}: {
  /** Produkty, które można teraz kupić. */
  produkty: Produkt[];
  sposoby: Sposob[];
  regulamin: string;
  /** Klucze testowe Stripe; płatność online widzi wtedy tylko właściciel. */
  test: boolean;
}) {
  const [wybor, setWybor] = useState<Sposob>(sposoby[0]);
  const { slugi: zapisane, usun, wyczysc, gotowy } = useKoszyk();
  const pozycje = zapisane.flatMap((s) => produkty.find((p) => p.slug === s) ?? []);
  const slugi = pozycje.map((p) => p.slug);

  // Produkt mógł zniknąć ze sklepu od ostatniej wizyty.
  const wycofany = zapisane.find((s) => !slugi.includes(s));
  useEffect(() => {
    if (wycofany && produkty.length > 0) usun(wycofany);
  }, [wycofany, produkty, usun]);
  // Po wysłaniu koszyk się czyści, ale potwierdzenie ma zostać na ekranie.
  const [wyslane, setWyslane] = useState(false);
  const zUsluga = !mozeZaplacic(pozycje);
  const sposob = wyslane || zUsluga ? "zapytanie" : wybor;

  if (!gotowy) return <p className="min-h-60 text-lg text-muted">Wczytuję koszyk…</p>;

  if (slugi.length === 0 && !wyslane) {
    return (
      <div className="flex flex-col items-start gap-6">
        <p className="text-lg">Twój koszyk jest pusty.</p>
        <Link href="/sklep" className={przycisk.limonka}>
          Przejdź do sklepu
        </Link>
      </div>
    );
  }

  return (
    <div className="grid items-start gap-x-16 gap-y-12 lg:grid-cols-2">
      {!wyslane && (
        <div>
          <ul>
            {pozycje.map((p) => (
              <li
                key={p.slug}
                className="flex flex-wrap items-center justify-between gap-x-6 gap-y-2 border-t border-line py-5"
              >
                <div>
                  <h2 className="text-xl font-bold">{p.nazwa}</h2>
                  <p className="text-sm text-muted">{p.etykieta}</p>
                </div>
                <div className="flex items-center gap-6">
                  <strong className="text-lg">{zl(brutto(p))}</strong>
                  <button
                    type="button"
                    onClick={() => usun(p.slug)}
                    aria-label={`Usuń z koszyka: ${p.nazwa}`}
                    className="min-h-11 cursor-pointer text-sm underline underline-offset-4"
                  >
                    Usuń
                  </button>
                </div>
              </li>
            ))}
          </ul>
          <div className="flex items-start justify-between border-t-2 border-ink py-5 text-lg">
            <span className="pt-2">Razem</span>
            <span className="text-right">
              <strong className="block text-[32px] leading-[1.3]">{zl(sumaBrutto(pozycje))}</strong>
              <span className="text-sm text-muted">z VAT, {zl(sumaNetto(pozycje))} netto</span>
            </span>
          </div>
          {sposob === "zapytanie" && (
            <p className="text-muted">
              Wysyłasz zapytanie, teraz nic nie płacisz. Odpiszę w ciągu jednego dnia roboczego i ustalimy szczegóły oraz płatność.
            </p>
          )}
        </div>
      )}
      <div className="flex flex-col gap-6">
        {test && !wyslane && (
          <p className="rounded-lg border border-amber-300 bg-amber-50 p-4 text-amber-950">
            Tryb testowy Stripe. Płatność online widzisz tylko Ty, bo jesteś zalogowany do panelu.
          </p>
        )}
        {sposoby.length > 1 && zUsluga && !wyslane && (
          <p className="rounded-lg bg-panel p-4">
            W koszyku jest usługa, dlatego wysyłasz zapytanie. Termin i zakres ustalimy osobno.
            {coCyfrowe(pozycje) && ` Jeśli chcesz kupić ${coCyfrowe(pozycje)} od razu, usuń usługę z koszyka.`}
          </p>
        )}
        {sposoby.length > 1 && !zUsluga && !wyslane && (
          <fieldset className="flex flex-col gap-3">
            <legend className="mb-3 text-xl font-bold">Jak chcesz kupić?</legend>
            {sposoby.map((s) => (
              <label
                key={s}
                className="flex cursor-pointer items-start gap-3 rounded-lg border border-line p-4 has-checked:border-ink has-checked:bg-panel"
              >
                <input
                  type="radio"
                  name="wybor-sposobu"
                  value={s}
                  checked={sposob === s}
                  onChange={() => setWybor(s)}
                  className="mt-1 size-4 accent-ink"
                />
                <span>
                  <strong className="block">{OPIS[s].nazwa}</strong>
                  <span className="text-sm text-muted">{OPIS[s].opis}</span>
                </span>
              </label>
            ))}
          </fieldset>
        )}
        {sposob === "zapytanie" ? (
          <ContactForm
            cta="Wyślij zapytanie"
            produkty={slugi}
            wiadomoscWymagana={false}
            wariant="jasny"
            poWyslaniu={() => {
              setWyslane(true);
              wyczysc();
            }}
          />
        ) : (
          <FormularzZamowienia
            sposob={sposob}
            produkty={slugi}
            regulamin={regulamin}
            cyfrowe={zgodaCyfrowa(pozycje)}
            poZlozeniu={wyczysc}
          />
        )}
      </div>
    </div>
  );
}
