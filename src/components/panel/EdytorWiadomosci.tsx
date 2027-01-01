"use client";

import { useRef, useState, useTransition } from "react";

import { POLE, PRZYCISK, PRZYCISK_OBRYS } from "@/components/panel/ui";
import { OPIS_ZNACZNIKA, PODPIS_DOMYSLNY, przyklad, WIADOMOSCI, zbudujMail } from "@/lib/wiadomosci";
import {
  przywrocWiadomosc,
  wyslijProbna,
  zapiszWiadomosc,
  type DaneWiadomosci,
  type Edytowana,
  type WynikWiadomosci,
} from "@/server/panel-wiadomosci-actions";

type PoleTresci = keyof DaneWiadomosci;

export default function EdytorWiadomosci({
  klucz,
  dane,
  zmieniona,
}: {
  klucz: Edytowana;
  dane: DaneWiadomosci;
  zmieniona: boolean;
}) {
  const [d, setD] = useState(dane);
  const [wynik, setWynik] = useState<WynikWiadomosci | null>(null);
  const [trwa, start] = useTransition();
  const ostatnie = useRef<HTMLInputElement | HTMLTextAreaElement | null>(null);

  const opis = klucz === "podpis" ? null : WIADOMOSCI[klucz];
  const podglad = zbudujMail({
    tresc: d,
    podpis: d.podpis,
    strona: "",
    ...przyklad(klucz === "podpis" ? "zamowienie" : klucz, "https://lukaszdobija.pl"),
  });

  const zmien = (pole: PoleTresci, wartosc: string) => {
    setD((s) => ({ ...s, [pole]: wartosc }));
    setWynik(null);
  };

  const wykonaj = (akcja: typeof zapiszWiadomosc) =>
    start(async () => {
      try {
        setWynik(await akcja(klucz, d));
      } catch {
        setWynik({ ok: false, komunikat: "Brak połączenia z serwerem. Spróbuj jeszcze raz." });
      }
    });

  /** Wstawia znacznik tam, gdzie ostatnio stał kursor. */
  const wstawZnacznik = (z: string) => {
    const el = ostatnie.current;
    const pole = (el?.name ?? "wstep") as PoleTresci;
    const od = el?.selectionStart ?? d[pole].length;
    const doKonca = el?.selectionEnd ?? od;
    zmien(pole, `${d[pole].slice(0, od)}{${z}}${d[pole].slice(doKonca)}`);
    requestAnimationFrame(() => {
      el?.focus();
      el?.setSelectionRange(od + z.length + 2, od + z.length + 2);
    });
  };

  const pole = (nazwa: PoleTresci, etykieta: string, wiersze = 0, pomoc?: string) => {
    const blad = wynik?.bledy?.[nazwa];
    const wspolne = {
      id: nazwa,
      name: nazwa,
      value: d[nazwa],
      "aria-invalid": Boolean(blad),
      "aria-describedby": blad ? `${nazwa}-blad` : undefined,
      onFocus: (e: React.FocusEvent<HTMLInputElement | HTMLTextAreaElement>) => {
        ostatnie.current = e.currentTarget;
      },
      onChange: (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => zmien(nazwa, e.target.value),
    };
    return (
      <div className="space-y-1.5">
        <label htmlFor={nazwa} className="block text-sm font-bold">
          {etykieta}
        </label>
        {pomoc && <p className="text-sm text-muted">{pomoc}</p>}
        {wiersze ? (
          <textarea {...wspolne} rows={wiersze} className={`${POLE} h-auto w-full ${blad ? "border-red-700" : ""}`} />
        ) : (
          <input {...wspolne} className={`${POLE} w-full ${blad ? "border-red-700" : ""}`} />
        )}
        {blad && (
          <p id={`${nazwa}-blad`} className="text-sm text-red-700">
            {blad}
          </p>
        )}
      </div>
    );
  };

  return (
    <div className="grid items-start gap-8 lg:grid-cols-2">
      <form
        className="space-y-6"
        onSubmit={(e) => {
          e.preventDefault();
          wykonaj(zapiszWiadomosc);
        }}
      >
        {opis ? (
          <>
            {pole("temat", "Temat")}
            {pole("wstep", "Wstęp", 6, "Pusty wiersz zaczyna nowy akapit.")}
            {pole("zakonczenie", "Zakończenie (opcjonalnie)", 5)}
            {opis.znaczniki.length > 0 && <div className="space-y-2">
              <p className="text-sm font-bold">Wstaw dane klienta</p>
              <div className="flex flex-wrap gap-2">
                {opis.znaczniki.map((z) => (
                  <button
                    key={z}
                    type="button"
                    onClick={() => wstawZnacznik(z)}
                    className="min-h-11 cursor-pointer rounded-lg border border-black/15 bg-white px-3 text-sm hover:border-ink"
                  >
                    {`{${z}}`} <span className="text-muted">{OPIS_ZNACZNIKA[z]}</span>
                  </button>
                ))}
              </div>
            </div>}
            <p className="rounded-xl border border-black/10 bg-white p-4 text-sm text-muted">
              Strona sama wstawia między wstępem a zakończeniem: {opis.stale}.
            </p>
          </>
        ) : (
          pole("podpis", "Podpis", 4)
        )}

        <div className="flex flex-wrap items-center gap-3">
          <button type="submit" disabled={trwa} className={`${PRZYCISK} disabled:opacity-60`}>
            Zapisz
          </button>
          <button
            type="button"
            disabled={trwa}
            onClick={() => wykonaj(wyslijProbna)}
            className={`${PRZYCISK_OBRYS} disabled:opacity-60`}
          >
            Wyślij próbny mail do mnie
          </button>
          {zmieniona && (
            <button
              type="button"
              disabled={trwa}
              onClick={() => {
                if (window.confirm("Przywrócić treść domyślną? Twoja wersja zniknie.")) {
                  start(async () => {
                    try {
                      await przywrocWiadomosc(klucz);
                      setD((s) => (opis ? { ...s, ...opis.domyslna } : { ...s, podpis: PODPIS_DOMYSLNY }));
                      setWynik({ ok: true, komunikat: "Przywrócona treść domyślna." });
                    } catch {
                      setWynik({ ok: false, komunikat: "Nie udało się przywrócić. Spróbuj jeszcze raz." });
                    }
                  });
                }
              }}
              className="min-h-11 cursor-pointer text-sm underline underline-offset-4"
            >
              Przywróć domyślną
            </button>
          )}
        </div>
        <p role="status" className={wynik && !wynik.ok ? "text-red-700" : ""}>
          {trwa ? "Chwila…" : wynik?.komunikat}
        </p>
      </form>

      <section aria-label="Podgląd" className="min-w-0 space-y-3">
        <h2 className="text-xl font-bold">Podgląd</h2>
        <p className="text-sm text-muted">Przykładowe zamówienie. Zmienia się w trakcie pisania.</p>
        <div className="overflow-hidden rounded-xl border border-black/10 bg-white">
          <p className="border-b border-black/10 px-4 py-3 text-sm">
            <span className="text-muted">Temat: </span>
            <strong>{podglad.temat}</strong>
          </p>
          <iframe
            title="Podgląd wiadomości"
            srcDoc={podglad.html}
            sandbox="allow-same-origin"
            tabIndex={-1}
            onLoad={(e) => {
              const el = e.currentTarget;
              el.style.height = `${el.contentDocument?.body.scrollHeight ?? 800}px`;
            }}
            className="pointer-events-none block h-[800px] w-full"
          />
        </div>
      </section>
    </div>
  );
}
