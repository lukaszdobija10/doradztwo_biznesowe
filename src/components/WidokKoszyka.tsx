"use client";

import Link from "next/link";
import { useState } from "react";
import ContactForm from "@/components/ContactForm";
import { useKoszyk } from "@/components/Koszyk";
import { przycisk } from "@/components/ui";
import { brutto, sumaBrutto, sumaNetto, znajdzProdukt, zl } from "@/lib/oferta";

export default function WidokKoszyka() {
  const { slugi, usun, wyczysc, gotowy } = useKoszyk();
  // Po wysłaniu koszyk się czyści, ale potwierdzenie ma zostać na ekranie.
  const [wyslane, setWyslane] = useState(false);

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

  const pozycje = slugi.map((s) => znajdzProdukt(s)!);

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
          <p className="text-muted">
            Wysyłasz zapytanie, teraz nic nie płacisz. Odpiszę w ciągu jednego dnia roboczego i ustalimy szczegóły oraz płatność.
          </p>
        </div>
      )}
      <ContactForm
        cta="Wyślij zapytanie"
        produkty={slugi}
        wiadomoscWymagana={false}
        poWyslaniu={() => {
          setWyslane(true);
          wyczysc();
        }}
      />
    </div>
  );
}
