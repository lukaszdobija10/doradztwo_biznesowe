import type { Metadata } from "next";

import Ptaszek from "@/components/panel/Ptaszek";
import Usun from "@/components/panel/Usun";
import { Etykieta, FORMULARZ, Karta, Licznik, POLE, PRZYCISK, PRZYCISK_OBRYS, Pusto, Sekcja, Tytul, Wiersz } from "@/components/panel/ui";
import { dzienTygodnia, dzis, iso, krotko, plusDni, zaIleDni } from "@/lib/daty";
import { wymagajUzytkownika } from "@/lib/sesja";
import { nawyki, pomiary, treningi } from "@/server/dane";
import { dodajNawyk, dodajPomiar, dodajTrening, przelaczNawyk, usunNawyk, usunPomiar, usunTrening } from "@/server/zycie-actions";

export const metadata: Metadata = { title: "Zdrowie" };

const liczba = (v: number) => v.toLocaleString("pl-PL", { maximumFractionDigits: 2 });

export default async function Zdrowie() {
  const uzytkownik = await wymagajUzytkownika();
  const dzisiaj = dzis();
  // Dziś jest pierwsze, żeby na telefonie nie trzeba było przewijać.
  const tydzien = Array.from({ length: 7 }, (_, i) => plusDni(dzisiaj, -i));

  const [listaNawykow, listaPomiarow, listaTreningow] = await Promise.all([
    nawyki(uzytkownik.id, tydzien[6]),
    pomiary(uzytkownik.id),
    treningi(uzytkownik.id),
  ]);

  // Pomiary są od najnowszych, więc pierwszy w grupie to aktualna wartość.
  const rodzaje = Map.groupBy(listaPomiarow, (p) => p.rodzaj);
  const wTygodniu = listaTreningow.filter((t) => zaIleDni(t.data) > -7);

  return (
    <div className="space-y-10">
      <Tytul>Zdrowie i nawyki</Tytul>

      <Sekcja tytul="Nawyki, ostatnie 7 dni">
        <div className="space-y-3">
          {listaNawykow.length === 0 ? (
            <Pusto>Dodaj nawyk, który chcesz odhaczać codziennie.</Pusto>
          ) : (
            <div className="relative overflow-x-auto rounded-xl border border-black/10 bg-white px-4">
              <table className="w-full">
                <thead>
                  <tr className="text-sm text-muted">
                    <th scope="col" className="py-3 text-left font-normal">Nawyk</th>
                    {tydzien.map((d) => (
                      <th key={iso(d)} scope="col" className="w-11 min-w-11 py-3 font-normal">
                        {d === tydzien[0] ? "dziś" : dzienTygodnia(d)}
                      </th>
                    ))}
                    <th className="w-10"><span className="sr-only">Usuń</span></th>
                  </tr>
                </thead>
                <tbody>
                  {listaNawykow.map((n) => {
                    const zrobione = new Set(n.dni.map((d) => iso(d.data)));
                    return (
                      <tr key={n.id} className="border-t border-black/5">
                        <th scope="row" className="min-w-32 py-2 text-left font-normal">{n.nazwa}</th>
                        {tydzien.map((d) => {
                          const klucz = iso(d);
                          return (
                            <td key={klucz} className="py-2">
                              <div className="flex justify-center">
                                <Ptaszek
                                  akcja={przelaczNawyk.bind(null, n.id, klucz, !zrobione.has(klucz))}
                                  zaznaczony={zrobione.has(klucz)}
                                  opis={`${n.nazwa}, ${krotko(d)}`}
                                />
                              </div>
                            </td>
                          );
                        })}
                        <td><Usun akcja={usunNawyk.bind(null, n.id)} nazwa={`nawyk „${n.nazwa}” z historią`} /></td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
          <form action={dodajNawyk} className="flex flex-wrap gap-3">
            <input name="nazwa" required maxLength={100} placeholder="Nowy nawyk" aria-label="Nowy nawyk" className={`${POLE} flex-1 basis-48`} />
            <button type="submit" className={PRZYCISK}>Dodaj nawyk</button>
          </form>
        </div>
      </Sekcja>

      <Sekcja tytul="Pomiary">
        <div className="space-y-3">
          {rodzaje.size > 0 && (
            <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
              {[...rodzaje].map(([rodzaj, lista]) => {
                const [ostatni, poprzedni] = lista;
                const zmiana = poprzedni ? Number(ostatni.wartosc) - Number(poprzedni.wartosc) : 0;
                return (
                  <Licznik
                    key={rodzaj}
                    wartosc={`${liczba(Number(ostatni.wartosc))} ${ostatni.jednostka}`}
                    opis={`${rodzaj}, ${krotko(ostatni.data)}${zmiana ? ` (${zmiana > 0 ? "+" : "−"}${liczba(Math.abs(zmiana))})` : ""}`}
                  />
                );
              })}
            </div>
          )}
          <form action={dodajPomiar} className={`${FORMULARZ} grid items-end gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_1fr_1fr_auto_auto]`}>
            <Etykieta tekst="Co mierzysz">
              <input name="rodzaj" required maxLength={60} list="rodzaje-pomiarow" defaultValue={listaPomiarow[0]?.rodzaj} className={POLE} />
            </Etykieta>
            <Etykieta tekst="Wartość">
              <input name="wartosc" required inputMode="decimal" pattern="\s*-?[0-9]+([.,][0-9]{1,2})?\s*" title="Na przykład 82,5" className={POLE} />
            </Etykieta>
            <Etykieta tekst="Jednostka">
              <input name="jednostka" required maxLength={20} defaultValue={listaPomiarow[0]?.jednostka} className={POLE} />
            </Etykieta>
            <Etykieta tekst="Data">
              <input type="date" name="data" required defaultValue={iso(dzisiaj)} className={POLE} />
            </Etykieta>
            <button type="submit" className={PRZYCISK}>Zapisz</button>
            <datalist id="rodzaje-pomiarow">
              {[...new Set(["Waga", "Obwód pasa", "Ciśnienie skurczowe", "Sen", ...rodzaje.keys()])].map((r) => (
                <option key={r} value={r} />
              ))}
            </datalist>
          </form>
          {listaPomiarow.length > 0 && (
            <details className="rounded-xl border border-black/10 bg-white px-4">
              <summary className="min-h-11 cursor-pointer py-3 font-bold">Historia pomiarów</summary>
              <ul>
                {listaPomiarow.map((p) => (
                  <Wiersz key={p.id}>
                    <span className="w-14 text-sm text-muted">{krotko(p.data)}</span>
                    <span className="min-w-0 flex-1">{p.rodzaj}</span>
                    <strong>{liczba(Number(p.wartosc))} {p.jednostka}</strong>
                    <Usun akcja={usunPomiar.bind(null, p.id)} nazwa={`${p.rodzaj}, ${krotko(p.data)}`} />
                  </Wiersz>
                ))}
              </ul>
            </details>
          )}
        </div>
      </Sekcja>

      <Sekcja
        tytul="Treningi"
        obok={
          <span className="text-sm text-muted">
            ostatnie 7 dni: {wTygodniu.length}, razem {wTygodniu.reduce((s, t) => s + t.minuty, 0)} min
          </span>
        }
      >
        <div className="space-y-3">
          <form action={dodajTrening} className={`${FORMULARZ} grid items-end gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_auto_1fr_auto_auto]`}>
            <Etykieta tekst="Trening">
              <input name="rodzaj" required maxLength={60} className={POLE} />
            </Etykieta>
            <Etykieta tekst="Minuty">
              <input name="minuty" type="number" required min={1} max={1440} className={POLE} />
            </Etykieta>
            <Etykieta tekst="Notatka (opcjonalnie)">
              <input name="notatka" maxLength={300} className={POLE} />
            </Etykieta>
            <Etykieta tekst="Data">
              <input type="date" name="data" required defaultValue={iso(dzisiaj)} className={POLE} />
            </Etykieta>
            <button type="submit" className={PRZYCISK_OBRYS}>Dodaj</button>
          </form>
          {listaTreningow.length > 0 && (
            <Karta>
              <ul>
                {listaTreningow.map((t) => (
                  <Wiersz key={t.id}>
                    <span className="w-14 text-sm text-muted">{krotko(t.data)}</span>
                    <span className="min-w-0 flex-1 break-words">
                      {t.rodzaj}
                      {t.notatka && <span className="block text-sm text-muted">{t.notatka}</span>}
                    </span>
                    <span>{t.minuty} min</span>
                    <Usun akcja={usunTrening.bind(null, t.id)} nazwa={`${t.rodzaj}, ${krotko(t.data)}`} />
                  </Wiersz>
                ))}
              </ul>
            </Karta>
          )}
        </div>
      </Sekcja>
    </div>
  );
}
