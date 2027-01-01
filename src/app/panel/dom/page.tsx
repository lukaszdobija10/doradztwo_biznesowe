import type { Metadata } from "next";

import Ptaszek from "@/components/panel/Ptaszek";
import Usun from "@/components/panel/Usun";
import { Etykieta, FORMULARZ, Karta, POLE, PRZYCISK, PRZYCISK_OBRYS, Pusto, Sekcja, Tytul, Wiersz } from "@/components/panel/ui";
import type { RodzajDaty } from "@/generated/prisma/enums";
import { dzien, zaIleDni } from "@/lib/daty";
import { wymagajUzytkownika } from "@/lib/sesja";
import { listyDomowe, wazneDaty } from "@/server/dane";
import { dodajDate, dodajPozycje, przelaczPozycje, usunDate, wyczyscListe } from "@/server/zycie-actions";

export const metadata: Metadata = { title: "Dom" };

const RODZAJ: Record<RodzajDaty, string> = {
  URODZINY: "urodziny",
  OPLATA: "opłata",
  DOKUMENT: "dokument",
  INNE: "inne",
};

function zaIle(dni: number) {
  if (dni === 0) return "dziś";
  if (dni === 1) return "jutro";
  return dni > 0 ? `za ${dni} dni` : `${-dni} ${dni === -1 ? "dzień" : "dni"} po terminie`;
}

export default async function Dom() {
  const uzytkownik = await wymagajUzytkownika();
  const [daty, pozycje] = await Promise.all([wazneDaty(uzytkownik.id), listyDomowe(uzytkownik.id)]);
  const listy = Map.groupBy(pozycje, (p) => p.lista);

  return (
    <div className="space-y-10">
      <Tytul>Dom i rodzina</Tytul>

      <Sekcja tytul="Ważne daty">
        <div className="space-y-3">
          <form action={dodajDate} className={`${FORMULARZ} grid items-end gap-3 sm:grid-cols-2 lg:grid-cols-[1fr_auto_auto_auto_auto]`}>
            <Etykieta tekst="Co">
              <input name="nazwa" required maxLength={200} className={POLE} />
            </Etykieta>
            <Etykieta tekst="Rodzaj">
              <select name="rodzaj" className={POLE}>
                {Object.entries(RODZAJ).map(([klucz, nazwa]) => (
                  <option key={klucz} value={klucz}>{nazwa}</option>
                ))}
              </select>
            </Etykieta>
            <Etykieta tekst="Data">
              <input type="date" name="data" required className={POLE} />
            </Etykieta>
            <label className="flex min-h-11 items-center gap-2">
              <input type="checkbox" name="coRok" value="tak" className="size-5 accent-ink" />
              co rok
            </label>
            <button type="submit" className={PRZYCISK}>Dodaj</button>
          </form>
          {daty.length === 0 ? (
            <Pusto>Dodaj urodziny, przegląd auta, koniec polisy albo ważność dowodu.</Pusto>
          ) : (
            <Karta>
              <ul>
                {daty.map((d) => {
                  const dni = zaIleDni(d.kiedy);
                  return (
                    <Wiersz key={d.id}>
                      <span className="min-w-0 flex-1 basis-40 break-words">
                        {d.nazwa}
                        <span className="block text-sm text-muted">
                          {RODZAJ[d.rodzaj]}{d.coRok && ", co rok"}
                        </span>
                      </span>
                      <span className="text-sm text-muted">{dzien(d.kiedy)}</span>
                      <strong className={dni < 0 ? "text-red-700" : ""}>{zaIle(dni)}</strong>
                      <Usun akcja={usunDate.bind(null, d.id)} nazwa={d.nazwa} />
                    </Wiersz>
                  );
                })}
              </ul>
            </Karta>
          )}
        </div>
      </Sekcja>

      <Sekcja tytul="Listy">
        <div className="space-y-3">
          <form action={dodajPozycje} className={`${FORMULARZ} grid items-end gap-3 sm:grid-cols-[1fr_2fr_auto]`}>
            <Etykieta tekst="Lista">
              <input name="lista" required maxLength={60} list="listy" defaultValue={pozycje.at(-1)?.lista ?? "Zakupy"} className={POLE} />
            </Etykieta>
            <Etykieta tekst="Co dopisać">
              <input name="tresc" required maxLength={200} className={POLE} />
            </Etykieta>
            <button type="submit" className={PRZYCISK}>Dopisz</button>
            <datalist id="listy">
              {[...new Set(["Zakupy", "Dom", "Prezenty", ...listy.keys()])].map((l) => (
                <option key={l} value={l} />
              ))}
            </datalist>
          </form>
          {listy.size === 0 ? (
            <Pusto>Listy są puste. Nazwij listę i dopisz pierwszą rzecz.</Pusto>
          ) : (
            <div className="grid gap-3 lg:grid-cols-2">
              {[...listy].map(([nazwa, lista]) => (
                <section key={nazwa} className="rounded-xl border border-black/10 bg-white p-4">
                  <h3 className="font-bold break-words">{nazwa}</h3>
                  <ul>
                    {lista.map((p) => (
                      <Wiersz key={p.id}>
                        <Ptaszek akcja={przelaczPozycje.bind(null, p.id, !p.zrobioneO)} zaznaczony={Boolean(p.zrobioneO)} opis={p.tresc} />
                        <span className={`min-w-0 flex-1 break-words ${p.zrobioneO ? "text-muted line-through" : ""}`}>
                          {p.tresc}
                        </span>
                      </Wiersz>
                    ))}
                  </ul>
                  {lista.some((p) => p.zrobioneO) && (
                    <form action={wyczyscListe.bind(null, nazwa)} className="mt-3">
                      <button type="submit" className={PRZYCISK_OBRYS}>Usuń odhaczone</button>
                    </form>
                  )}
                </section>
              ))}
            </div>
          )}
        </div>
      </Sekcja>
    </div>
  );
}
