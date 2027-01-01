import type { Metadata } from "next";

import Usun from "@/components/panel/Usun";
import WierszZadania from "@/components/panel/WierszZadania";
import { Etykieta, FORMULARZ, POLE, PRZYCISK, PRZYCISK_OBRYS, Pusto, Sekcja, Tytul } from "@/components/panel/ui";
import { dzien, krotko, zalegle } from "@/lib/daty";
import { wymagajUzytkownika } from "@/lib/sesja";
import { cele } from "@/server/dane";
import { dodajZadanie } from "@/server/zadania-actions";
import { dodajCel, przelaczCel, usunCel } from "@/server/zycie-actions";

export const metadata: Metadata = { title: "Cele" };

export default async function Cele() {
  const uzytkownik = await wymagajUzytkownika();
  const lista = await cele(uzytkownik.id);
  const otwarte = lista.filter((c) => !c.osiagnietyO);
  const osiagniete = lista.filter((c) => c.osiagnietyO);

  return (
    <div className="space-y-8">
      <Tytul opis="Kroki celu to zadania, więc widać je też na liście zadań.">Cele i projekty</Tytul>

      <form action={dodajCel} className={`${FORMULARZ} grid items-end gap-3 md:grid-cols-[1fr_auto_auto]`}>
        <Etykieta tekst="Cel">
          <input name="tytul" required maxLength={200} className={POLE} />
        </Etykieta>
        <Etykieta tekst="Termin (opcjonalnie)">
          <input type="date" name="termin" className={POLE} />
        </Etykieta>
        <button type="submit" className={PRZYCISK}>
          Dodaj cel
        </button>
        <div className="md:col-span-3">
          <Etykieta tekst="Po co to robisz (opcjonalnie)">
            <input name="opis" maxLength={5000} className={POLE} />
          </Etykieta>
        </div>
      </form>

      {otwarte.length === 0 ? (
        <Pusto>Żadnego celu w toku. Dodaj pierwszy powyżej.</Pusto>
      ) : (
        otwarte.map((c) => {
          const zrobione = c.kroki.filter((k) => k.zrobioneO).length;
          const procent = c.kroki.length ? Math.round((zrobione / c.kroki.length) * 100) : 0;
          return (
            <article key={c.id} className="space-y-4 rounded-xl border border-black/10 bg-white p-5">
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <h2 className="text-xl font-bold break-words">{c.tytul}</h2>
                  {c.opis && <p className="mt-1 break-words text-muted">{c.opis}</p>}
                  {c.termin && (
                    <p className={`mt-1 text-sm ${zalegle(c.termin) ? "font-bold text-red-700" : "text-muted"}`}>
                      Termin: {dzien(c.termin)}
                    </p>
                  )}
                </div>
                <Usun akcja={usunCel.bind(null, c.id)} nazwa={`cel „${c.tytul}” (kroki zostaną w zadaniach)`} />
              </div>

              {c.kroki.length > 0 && (
                <div className="flex items-center gap-3">
                  <div
                    role="progressbar"
                    aria-valuenow={procent}
                    aria-valuemin={0}
                    aria-valuemax={100}
                    aria-label={`Postęp: ${c.tytul}`}
                    className="h-2.5 flex-1 overflow-hidden rounded-full bg-black/10"
                  >
                    <div className="h-full bg-lime" style={{ width: `${procent}%` }} />
                  </div>
                  <span className="text-sm whitespace-nowrap text-muted">
                    {zrobione} z {c.kroki.length}
                  </span>
                </div>
              )}

              <ul>
                {c.kroki.map((k) => (
                  <WierszZadania key={k.id} zadanie={k} />
                ))}
              </ul>

              <form action={dodajZadanie} className="flex flex-wrap gap-3">
                <input type="hidden" name="celId" value={c.id} />
                <input
                  name="tresc"
                  required
                  maxLength={500}
                  placeholder="Następny krok"
                  aria-label={`Następny krok: ${c.tytul}`}
                  className={`${POLE} flex-1 basis-48`}
                />
                <input type="date" name="termin" aria-label="Termin kroku" className={POLE} />
                <button type="submit" className={PRZYCISK_OBRYS}>
                  Dodaj krok
                </button>
              </form>

              <form action={przelaczCel.bind(null, c.id, true)}>
                <button type="submit" className={PRZYCISK_OBRYS}>
                  Cel osiągnięty
                </button>
              </form>
            </article>
          );
        })
      )}

      {osiagniete.length > 0 && (
        <Sekcja tytul="Osiągnięte">
          <ul className="rounded-xl border border-black/10 bg-white px-4">
            {osiagniete.map((c) => (
              <li key={c.id} className="flex items-center gap-4 border-b border-black/5 py-3 last:border-0">
                <span className="min-w-0 flex-1 break-words">{c.tytul}</span>
                <span className="text-sm text-muted">{krotko(c.osiagnietyO!)}</span>
                <form action={przelaczCel.bind(null, c.id, false)}>
                  <button type="submit" className="min-h-11 cursor-pointer text-sm underline underline-offset-4">
                    Wznów
                  </button>
                </form>
              </li>
            ))}
          </ul>
        </Sekcja>
      )}
    </div>
  );
}
