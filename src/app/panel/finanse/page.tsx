import type { Metadata } from "next";
import Link from "next/link";

import Ptaszek from "@/components/panel/Ptaszek";
import Usun from "@/components/panel/Usun";
import { Etykieta, FORMULARZ, Karta, Licznik, POLE, PRZYCISK, PRZYCISK_OBRYS, Pusto, Sekcja, Tytul, Wiersz } from "@/components/panel/ui";
import { dzis, iso, krotko, miesiac } from "@/lib/daty";
import { zlGr } from "@/lib/kwoty";
import { wymagajUzytkownika } from "@/lib/sesja";
import { staleOplaty, wpisy, wplatyZeSklepu } from "@/server/dane";
import { dodajStala, dodajWpis, przelaczStala, usunStala, usunWpis } from "@/server/zycie-actions";

export const metadata: Metadata = { title: "Finanse" };

const KATEGORIE = ["Mieszkanie", "Jedzenie", "Transport", "Firma", "Zdrowie", "Rozrywka", "Inne"];

export default async function Finanse({
  searchParams,
}: {
  searchParams: Promise<{ miesiac?: string }>;
}) {
  const uzytkownik = await wymagajUzytkownika();
  const m = miesiac((await searchParams).miesiac);

  const [lista, stale, sklep] = await Promise.all([
    wpisy(uzytkownik.id, m.od, m.do),
    staleOplaty(uzytkownik.id, m.klucz),
    wplatyZeSklepu(m.od, m.do),
  ]);

  const suma = (typ: "PRZYCHOD" | "WYDATEK") =>
    lista.filter((w) => w.typ === typ).reduce((s, w) => s + w.kwotaGr, 0);
  const przychody = suma("PRZYCHOD");
  const wydatki = suma("WYDATEK");
  const doZaplaty = stale.filter((s) => s.wpisy.length === 0).reduce((s, o) => s + o.kwotaGr, 0);

  const wKategoriach = new Map<string, number>();
  for (const w of lista)
    if (w.typ === "WYDATEK") wKategoriach.set(w.kategoria, (wKategoriach.get(w.kategoria) ?? 0) + w.kwotaGr);
  const kategorie = [...wKategoriach].sort((a, b) => b[1] - a[1]);

  // W innym miesiącu niż bieżący podpowiadamy jego pierwszy dzień.
  const domyslnaData = iso(dzis()).startsWith(m.klucz) ? iso(dzis()) : `${m.klucz}-01`;

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <Tytul>Finanse</Tytul>
        <nav aria-label="Miesiąc" className="flex items-center gap-2">
          <Link href={`/panel/finanse?miesiac=${m.poprzedni}`} aria-label="Poprzedni miesiąc" className={PRZYCISK_OBRYS}>
            ‹
          </Link>
          <strong className="min-w-40 text-center">{m.nazwa}</strong>
          <Link href={`/panel/finanse?miesiac=${m.nastepny}`} aria-label="Następny miesiąc" className={PRZYCISK_OBRYS}>
            ›
          </Link>
        </nav>
      </div>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Licznik wartosc={zlGr(przychody)} opis="przychody" />
        <Licznik wartosc={zlGr(wydatki)} opis="wydatki" />
        <Licznik wartosc={zlGr(przychody - wydatki)} opis="bilans" wyroznij />
        <Licznik wartosc={zlGr(doZaplaty)} opis="stałe opłaty do zapłaty" />
      </div>
      {sklep.ile > 0 && (
        <p className="text-sm text-muted">
          Wpłaty ze sklepu w tym miesiącu: {zlGr(sklep.suma)}. Nie są wliczone w bilans; dopisz je jako
          przychód, jeśli chcesz.
        </p>
      )}

      <form action={dodajWpis} className={`${FORMULARZ} grid items-end gap-3 sm:grid-cols-2 lg:grid-cols-[auto_1fr_1fr_1fr_auto_auto]`}>
        <Etykieta tekst="Rodzaj">
          <select name="typ" className={POLE}>
            <option value="WYDATEK">wydatek</option>
            <option value="PRZYCHOD">przychód</option>
          </select>
        </Etykieta>
        <Etykieta tekst="Kwota w zł">
          <input name="kwotaGr" required inputMode="decimal" pattern="\s*[0-9][0-9\s]*([.,][0-9]{1,2})?\s*" title="Na przykład 129,90" className={POLE} />
        </Etykieta>
        <Etykieta tekst="Kategoria">
          <input name="kategoria" required maxLength={60} list="kategorie" className={POLE} />
        </Etykieta>
        <Etykieta tekst="Opis (opcjonalnie)">
          <input name="opis" maxLength={200} className={POLE} />
        </Etykieta>
        <Etykieta tekst="Data">
          <input key={domyslnaData} type="date" name="data" required defaultValue={domyslnaData} className={POLE} />
        </Etykieta>
        <button type="submit" className={PRZYCISK}>
          Dodaj
        </button>
        <datalist id="kategorie">
          {[...new Set([...KATEGORIE, ...lista.map((w) => w.kategoria)])].map((k) => (
            <option key={k} value={k} />
          ))}
        </datalist>
      </form>

      <div className="grid gap-8 lg:grid-cols-2 lg:gap-6">
        <Sekcja tytul="Wpisy">
          {lista.length === 0 ? (
            <Pusto>W tym miesiącu nie ma jeszcze wpisów.</Pusto>
          ) : (
            <Karta>
              <ul>
                {lista.map((w) => (
                  <Wiersz key={w.id}>
                    <span className="w-14 text-sm text-muted">{krotko(w.data)}</span>
                    <span className="min-w-0 flex-1 basis-32 break-words">
                      {w.opis || w.kategoria}
                      {w.opis && <span className="block text-sm text-muted">{w.kategoria}</span>}
                    </span>
                    <strong className="whitespace-nowrap">
                      {w.typ === "PRZYCHOD" ? "+" : "−"}
                      {zlGr(w.kwotaGr)}
                    </strong>
                    <Usun akcja={usunWpis.bind(null, w.id)} nazwa={w.opis || w.kategoria} />
                  </Wiersz>
                ))}
              </ul>
            </Karta>
          )}
        </Sekcja>

        <div className="min-w-0 space-y-8">
          <Sekcja tytul="Stałe opłaty">
            <div className="space-y-3">
              {stale.length === 0 ? (
                <Pusto>Dodaj czynsz, abonamenty albo ZUS. Odhaczenie zapisze wydatek w tym miesiącu.</Pusto>
              ) : (
                <Karta>
                  <ul>
                    {stale.map((s) => {
                      const zaplacona = s.wpisy.length > 0;
                      return (
                        <Wiersz key={s.id}>
                          <Ptaszek
                            akcja={przelaczStala.bind(null, s.id, m.klucz, !zaplacona)}
                            zaznaczony={zaplacona}
                            opis={`${s.nazwa}, zapłacone: ${m.nazwa}`}
                          />
                          <span className="min-w-0 flex-1 break-words">
                            {s.nazwa}
                            <span className="block text-sm text-muted">do {s.dzien}. dnia miesiąca</span>
                          </span>
                          <span className="whitespace-nowrap">{zlGr(s.kwotaGr)}</span>
                          <Usun akcja={usunStala.bind(null, s.id)} nazwa={s.nazwa} />
                        </Wiersz>
                      );
                    })}
                  </ul>
                </Karta>
              )}
              <form action={dodajStala} className={`${FORMULARZ} grid grid-cols-2 items-end gap-3`}>
                <Etykieta tekst="Nazwa">
                  <input name="nazwa" required maxLength={100} className={POLE} />
                </Etykieta>
                <Etykieta tekst="Kwota w zł">
                  <input name="kwotaGr" required inputMode="decimal" className={POLE} />
                </Etykieta>
                <Etykieta tekst="Kategoria">
                  <input name="kategoria" required maxLength={60} list="kategorie" className={POLE} />
                </Etykieta>
                <Etykieta tekst="Dzień miesiąca">
                  <input name="dzien" type="number" required min={1} max={31} className={POLE} />
                </Etykieta>
                <button type="submit" className={`${PRZYCISK_OBRYS} col-span-2 justify-self-start`}>
                  Dodaj stałą opłatę
                </button>
              </form>
            </div>
          </Sekcja>

          {kategorie.length > 0 && (
            <Sekcja tytul="Wydatki według kategorii">
              <Karta>
                <ul>
                  {kategorie.map(([nazwa, kwota]) => (
                    <Wiersz key={nazwa}>
                      <span className="min-w-0 flex-1 break-words">{nazwa}</span>
                      <span className="text-sm text-muted">{Math.round((kwota / wydatki) * 100)}%</span>
                      <strong className="whitespace-nowrap">{zlGr(kwota)}</strong>
                    </Wiersz>
                  ))}
                </ul>
              </Karta>
            </Sekcja>
          )}
        </div>
      </div>
    </div>
  );
}
