"use client";

import { useEffect, useRef, useState, useTransition, type ReactNode } from "react";

import { POLE, PRZYCISK, PRZYCISK_OBRYS } from "@/components/panel/ui";
import { naGrosze, zlGr } from "@/lib/kwoty";
import { bruttoGr, kategorie, STAWKI_VAT, type Pary, type StronaProduktu } from "@/lib/oferta";
import { zapiszProdukt, type WynikZapisu } from "@/server/panel-produkty-actions";

export type DaneProduktu = {
  nazwa: string;
  kategoria: string;
  etykieta: string;
  opis: string;
  netto: string;
  vat: number;
  cenaTekst: string;
  cenaPrzed: string;
  najnizsza30: string;
  akcja: string;
  przyciskTekst: string;
  przyciskAdres: string;
  cechy: Pary;
  strona?: StronaProduktu;
  widoczny: boolean;
};

const PUSTY: DaneProduktu = {
  nazwa: "",
  kategoria: "ebooki",
  etykieta: "",
  opis: "",
  netto: "",
  vat: 23,
  cenaTekst: "",
  cenaPrzed: "",
  najnizsza30: "",
  akcja: "koszyk",
  przyciskTekst: "",
  przyciskAdres: "",
  cechy: [],
  widoczny: true,
};

export default function FormularzProduktu({
  id = null,
  dane = PUSTY,
  tematy,
}: {
  id?: number | null;
  dane?: DaneProduktu;
  /** Inne produkty: [slug, nazwa]. */
  tematy: [string, string][];
}) {
  const [wynik, setWynik] = useState<WynikZapisu | null>(null);
  const [trwa, start] = useTransition();
  const [netto, setNetto] = useState(dane.netto);
  const [vat, setVat] = useState(dane.vat);
  const [akcja, setAkcja] = useState(dane.akcja);
  const [maStrone, setMaStrone] = useState(Boolean(dane.strona));
  const formularz = useRef<HTMLFormElement>(null);

  // Po nieudanym zapisie kursor staje w pierwszym błędnym polu.
  useEffect(() => {
    if (wynik && !wynik.ok) formularz.current?.querySelector<HTMLElement>("[aria-invalid=true]")?.focus();
  }, [wynik]);

  const s = dane.strona;
  const bledy = wynik?.bledy ?? {};
  const nettoGr = naGrosze(netto);

  // Zapis przez onSubmit, nie `action`: React czyści formularz po akcji,
  // a tu po błędzie wszystko ma zostać na swoim miejscu.
  const zapisz = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const form = new FormData(e.currentTarget);
    start(async () => {
      let w: WynikZapisu;
      try {
        w = await zapiszProdukt(id, form);
      } catch {
        w = { ok: false, bledy: { ogolny: "Brak połączenia z serwerem. Spróbuj jeszcze raz." } };
      }
      // Po dodaniu nowego produktu akcja przenosi na jego stronę i nic nie zwraca.
      if (!w) return;
      setWynik(w);
    });
  };

  const pole = (
    name: string,
    etykieta: string,
    wartosc: string | undefined,
    opcje: { podpowiedz?: string; wiersze?: number; max?: number } & React.InputHTMLAttributes<HTMLInputElement> = {},
  ) => {
    const { podpowiedz, wiersze, max, ...reszta } = opcje;
    const wspolne = {
      name,
      defaultValue: wartosc,
      maxLength: max,
      "aria-invalid": Boolean(bledy[name]),
      "aria-describedby": bledy[name] ? `${name}-blad` : podpowiedz ? `${name}-opis` : undefined,
    };
    return (
      <Ramka name={name} etykieta={etykieta} blad={bledy[name]} podpowiedz={podpowiedz}>
        {wiersze ? (
          <textarea {...wspolne} rows={wiersze} className={`${POLE} h-auto w-full aria-invalid:border-red-600`} />
        ) : (
          <input {...wspolne} {...reszta} className={`${POLE} w-full aria-invalid:border-red-600`} />
        )}
      </Ramka>
    );
  };

  return (
    <form
      ref={formularz}
      onSubmit={zapisz}
      onChange={() => wynik?.ok && setWynik(null)}
      noValidate
      className="max-w-[760px] space-y-6"
    >
      <Blok tytul="Podstawowe">
        {pole("nazwa", "Nazwa", dane.nazwa, { max: 120 })}
        <Para>
          <Ramka name="kategoria" etykieta="Kategoria" blad={bledy.kategoria}>
            <select name="kategoria" defaultValue={dane.kategoria} className={`${POLE} w-full`}>
              {kategorie.map((k) => (
                <option key={k.id} value={k.id}>
                  {k.nazwa}
                </option>
              ))}
            </select>
          </Ramka>
          {pole("etykieta", "Napis nad nazwą", dane.etykieta, {
            max: 60,
            podpowiedz: "Np. E-book. Puste: nazwa kategorii.",
          })}
        </Para>
        {pole("opis", "Krótki opis na karcie", dane.opis, { wiersze: 3, max: 600 })}
        <Ptaszek name="widoczny" zaznaczony={dane.widoczny}>
          Widoczny w sklepie
        </Ptaszek>
      </Blok>

      <Blok tytul="Cena">
        <Para>
          {pole("netto", "Cena netto (zł)", dane.netto, {
            inputMode: "decimal",
            onChange: (e) => setNetto(e.target.value),
            podpowiedz: nettoGr ? `Klient zobaczy ${zlGr(bruttoGr(nettoGr, vat))} z VAT.` : "Puste: bez kwoty.",
          })}
          <Ramka name="vat" etykieta="Stawka VAT" blad={bledy.vat}>
            <select
              name="vat"
              value={vat}
              onChange={(e) => setVat(Number(e.target.value))}
              className={`${POLE} w-full`}
            >
              {STAWKI_VAT.map((v) => (
                <option key={v} value={v}>
                  {v}%
                </option>
              ))}
            </select>
          </Ramka>
        </Para>
        {!netto.trim() &&
          pole("cenaTekst", "Tekst zamiast ceny", dane.cenaTekst, { max: 60, placeholder: "Wycena indywidualna" })}
        <Zwijane tytul="Obniżka" otwarte={Boolean(dane.cenaPrzed || bledy.cenaPrzed || bledy.najnizsza30)}>
          <p className="text-sm text-muted">
            Wyżej wpisz nową, niższą cenę. Tutaj podaj dwie kwoty z VAT. Przepisy wymagają pokazania
            najniższej ceny z 30 dni przed obniżką.
          </p>
          <Para>
            {pole("cenaPrzed", "Cena przed obniżką, z VAT", dane.cenaPrzed, { inputMode: "decimal" })}
            {pole("najnizsza30", "Najniższa z 30 dni, z VAT", dane.najnizsza30, { inputMode: "decimal" })}
          </Para>
        </Zwijane>
      </Blok>

      <Blok tytul="Przycisk">
        <Ramka name="akcja" etykieta="Co robi przycisk" blad={bledy.akcja}>
          <select
            name="akcja"
            value={akcja}
            onChange={(e) => setAkcja(e.target.value)}
            className={`${POLE} w-full`}
          >
            <option value="koszyk">Dodaje do koszyka</option>
            <option value="kontakt">Otwiera formularz kontaktowy</option>
            <option value="link">Prowadzi pod inny adres</option>
          </select>
        </Ramka>
        {akcja !== "koszyk" && (
          <Para>
            {pole("przyciskTekst", "Napis na przycisku", dane.przyciskTekst, { max: 40, placeholder: "Zapytaj" })}
            {akcja === "link" &&
              pole("przyciskAdres", "Adres", dane.przyciskAdres, { max: 500, placeholder: "https://" })}
          </Para>
        )}
      </Blok>

      <Blok tytul="Najważniejsze cechy">
        <p className="text-sm text-muted">Krótkie pary na karcie produktu, np. Format i PDF na e-mail. Najlepiej cztery.</p>
        <ListaPar
          name="cechy"
          poczatek={dane.cechy}
          max={8}
          etykiety={["Nazwa", "Wartość"]}
          dodaj="Dodaj cechę"
          blad={bledy.cechy}
        />
      </Blok>

      <Blok tytul="Strona produktu">
        <label className="flex min-h-11 cursor-pointer items-center gap-3">
          <input
            type="checkbox"
            name="maStrone"
            value="tak"
            checked={maStrone}
            onChange={(e) => setMaStrone(e.target.checked)}
            className="size-5 accent-ink"
          />
          Produkt ma własną stronę z opisem
        </label>
        {/* Ukryte, a nie usunięte: odznaczenie przez pomyłkę nie kasuje wpisanej treści. */}
        <div className={maStrone ? "space-y-5" : "hidden"}>
          {pole("wstep", "Wstęp", s?.wstep, { wiersze: 4, max: 2000 })}
          {pole("dlaKogo", "Dla kogo", s?.dlaKogo.join("\n"), { wiersze: 5, podpowiedz: "Każda linia to osobny punkt." })}
          {pole("listaTytul", "Nagłówek listy", s?.lista.tytul, { max: 120, placeholder: "Czego się nauczysz" })}
          {pole("listaPunkty", "Punkty listy", s?.lista.punkty.join("\n"), {
            wiersze: 7,
            podpowiedz: "Każda linia to osobny punkt.",
          })}
          <div className="space-y-5 border-t border-black/10 pt-5">
            {pole("programTytul", "Nagłówek programu", s?.program?.tytul, { max: 120, placeholder: "Co jest w środku" })}
            {pole("programWstep", "Zdanie pod nagłówkiem programu", s?.program?.wstep, { wiersze: 2, max: 600 })}
            <ListaPar
              name="moduly"
              poczatek={(s?.program?.moduly ?? []).map((m) => [m.pytanie, m.odpowiedz])}
              max={40}
              etykiety={["Tytuł części", "Opis części"]}
              dodaj="Dodaj część programu"
              blad={bledy.moduly}
              dlugie
            />
          </div>
          <div className="space-y-5 border-t border-black/10 pt-5">
            <Ptaszek name="kroki" zaznaczony={Boolean(s?.kroki)}>
              Pokaż sekcję „Jak wygląda współpraca”
            </Ptaszek>
            <Para>
              {pole("ctaTytul", "Hasło na dole strony", s?.cta.tytul, { max: 160, placeholder: "Masz pytania?" })}
              {pole("ctaPrzycisk", "Przycisk na dole strony", s?.cta.przycisk, { max: 60, placeholder: "Napisz do mnie" })}
            </Para>
            <Ramka name="ctaTemat" etykieta="O co pyta ten przycisk" blad={bledy.ctaTemat}>
              <select name="ctaTemat" defaultValue={s?.cta.temat ?? ""} className={`${POLE} w-full`}>
                <option value="">Ten produkt</option>
                {tematy.map(([slug, nazwa]) => (
                  <option key={slug} value={slug}>
                    {nazwa}
                  </option>
                ))}
              </select>
            </Ramka>
          </div>
        </div>
      </Blok>

      <div className="sticky bottom-0 -mx-4 flex flex-wrap items-center gap-x-5 gap-y-2 border-t border-black/10 bg-[#f6f6f4] px-4 py-4">
        <button type="submit" disabled={trwa} className={`${PRZYCISK} disabled:opacity-60`}>
          {trwa ? "Zapisuję…" : id === null ? "Dodaj produkt" : "Zapisz zmiany"}
        </button>
        <p role="status" className={wynik && !wynik.ok ? "text-red-700" : ""}>
          {wynik && !trwa && (wynik.ok ? "Zapisane." : (bledy.ogolny ?? "Popraw zaznaczone pola."))}
        </p>
      </div>
    </form>
  );
}

function Blok({ tytul, children }: { tytul: string; children: ReactNode }) {
  return (
    <section className="space-y-5 rounded-xl border border-black/10 bg-white p-4 sm:p-6">
      <h2 className="text-xl font-bold">{tytul}</h2>
      {children}
    </section>
  );
}

const Para = ({ children }: { children: ReactNode }) => (
  <div className="grid items-start gap-5 sm:grid-cols-2">{children}</div>
);

function Ramka({
  name,
  etykieta,
  blad,
  podpowiedz,
  children,
}: {
  name: string;
  etykieta: string;
  blad?: string;
  podpowiedz?: string;
  children: ReactNode;
}) {
  return (
    <div className="min-w-0">
      <label className="flex flex-col gap-1.5">
        <span className="text-sm font-bold">{etykieta}</span>
        {children}
      </label>
      {blad ? (
        <p id={`${name}-blad`} className="mt-1.5 text-sm text-red-700">
          {blad}
        </p>
      ) : (
        podpowiedz && (
          <p id={`${name}-opis`} className="mt-1.5 text-sm text-muted">
            {podpowiedz}
          </p>
        )
      )}
    </div>
  );
}

const Ptaszek = ({ name, zaznaczony, children }: { name: string; zaznaczony: boolean; children: ReactNode }) => (
  <label className="flex min-h-11 cursor-pointer items-center gap-3">
    <input type="checkbox" name={name} value="tak" defaultChecked={zaznaczony} className="size-5 accent-ink" />
    {children}
  </label>
);

function Zwijane({ tytul, otwarte, children }: { tytul: string; otwarte: boolean; children: ReactNode }) {
  const [reczne, setReczne] = useState(otwarte);
  return (
    <details open={reczne || otwarte} onToggle={(e) => setReczne(e.currentTarget.open)}>
      <summary className="flex min-h-11 cursor-pointer items-center font-bold underline underline-offset-4">
        {tytul}
      </summary>
      <div className="space-y-5 pt-2">{children}</div>
    </details>
  );
}

/** Powtarzane wiersze z dwoma polami; wysyłane jako `name-a` i `name-b`. */
function ListaPar({
  name,
  poczatek,
  max,
  etykiety,
  dodaj,
  blad,
  dlugie = false,
}: {
  name: string;
  poczatek: Pary;
  max: number;
  etykiety: [string, string];
  dodaj: string;
  blad?: string;
  dlugie?: boolean;
}) {
  const [wiersze, setWiersze] = useState(() => poczatek.map((para, klucz) => ({ klucz, para })));
  const nastepny = useRef(poczatek.length);

  return (
    <div className="space-y-4">
      {wiersze.map(({ klucz, para }, i) => (
        <div key={klucz} className="flex items-start gap-2">
          <div className={`grid min-w-0 flex-1 gap-2 ${dlugie ? "" : "sm:grid-cols-2"}`}>
            <input
              name={`${name}-a`}
              defaultValue={para[0]}
              aria-label={`${etykiety[0]} ${i + 1}`}
              placeholder={etykiety[0]}
              aria-invalid={Boolean(blad)}
              className={`${POLE} w-full`}
            />
            {dlugie ? (
              <textarea
                name={`${name}-b`}
                defaultValue={para[1]}
                rows={3}
                aria-label={`${etykiety[1]} ${i + 1}`}
                placeholder={etykiety[1]}
                className={`${POLE} h-auto w-full`}
              />
            ) : (
              <input
                name={`${name}-b`}
                defaultValue={para[1]}
                aria-label={`${etykiety[1]} ${i + 1}`}
                placeholder={etykiety[1]}
                className={`${POLE} w-full`}
              />
            )}
          </div>
          <button
            type="button"
            onClick={() => setWiersze((w) => w.filter((x) => x.klucz !== klucz))}
            aria-label={`Usuń wiersz ${i + 1}`}
            className="flex h-12 w-11 shrink-0 cursor-pointer items-center justify-center text-black/55 hover:text-red-700"
          >
            <svg aria-hidden width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
              <path d="M6 6l12 12M18 6L6 18" />
            </svg>
          </button>
        </div>
      ))}
      {blad && <p className="text-sm text-red-700">{blad}</p>}
      {wiersze.length < max && (
        <button
          type="button"
          onClick={() => {
            const klucz = nastepny.current++;
            setWiersze((w) => [...w, { klucz, para: ["", ""] }]);
          }}
          className={PRZYCISK_OBRYS}
        >
          {dodaj}
        </button>
      )}
    </div>
  );
}
