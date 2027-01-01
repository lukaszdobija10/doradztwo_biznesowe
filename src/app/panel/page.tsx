import Link from "next/link";

import Ptaszek from "@/components/panel/Ptaszek";
import Status from "@/components/panel/StatusZamowienia";
import WierszZadania from "@/components/panel/WierszZadania";
import { Karta, Licznik, Pusto, Sekcja, Tytul, Wiersz } from "@/components/panel/ui";
import { dzien, dzis, iso, miesiac, termin, zaIleDni, zalegle } from "@/lib/daty";
import { zlGr } from "@/lib/kwoty";
import { wymagajUzytkownika } from "@/lib/sesja";
import { numerZamowienia } from "@/lib/sklep";
import { aplikacje, nawyki, notatki, wazneDaty, wpisy, wplatyZeSklepu, zadania, zamowienia } from "@/server/dane";
import { przelaczNawyk } from "@/server/zycie-actions";

const wszystkie = (href: string) => (
  <Link href={href} className="text-sm text-muted underline underline-offset-4 hover:text-ink">
    Wszystkie
  </Link>
);

export default async function Panel() {
  const uzytkownik = await wymagajUzytkownika();
  const m = miesiac();
  const dzisiaj = dzis();

  const [listaZamowien, listaZadan, listaNotatek, listaAplikacji, listaNawykow, daty, finanse, sklep] =
    await Promise.all([
      zamowienia(),
      zadania(uzytkownik.id),
      notatki(uzytkownik.id),
      aplikacje(uzytkownik.id),
      nawyki(uzytkownik.id, dzisiaj),
      wazneDaty(uzytkownik.id),
      wpisy(uzytkownik.id, m.od, m.do),
      wplatyZeSklepu(m.od, m.do),
    ]);

  const czekaja = listaZamowien.filter((z) => z.status === "NOWE" || z.status === "OPLACONE");
  const otwarte = listaZadan.filter((z) => !z.zrobioneO);
  const naDzis = otwarte.filter((z) => z.termin && zaIleDni(z.termin) <= 0).length;
  const bliskie = daty.filter((d) => zaIleDni(d.kiedy) <= 30).slice(0, 6);
  const bilans = finanse.reduce((s, w) => s + (w.typ === "PRZYCHOD" ? w.kwotaGr : -w.kwotaGr), 0);

  return (
    <div className="space-y-10">
      <Tytul opis={dzien(new Date())}>
        Cześć{uzytkownik.imie ? `, ${uzytkownik.imie.split(" ")[0]}` : ""}
      </Tytul>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        <Link href="/panel/zamowienia">
          <Licznik wartosc={czekaja.length} opis="zamówień do obsłużenia" wyroznij={czekaja.length > 0} />
        </Link>
        <Link href="/panel/zamowienia">
          <Licznik wartosc={zlGr(sklep.suma)} opis="wpłaty ze sklepu w tym miesiącu" />
        </Link>
        <Link href="/panel/zadania">
          <Licznik wartosc={naDzis} opis="zadań na dziś i zaległych" wyroznij={naDzis > 0} />
        </Link>
        <Link href="/panel/finanse">
          <Licznik wartosc={zlGr(bilans)} opis="bilans miesiąca z finansów" />
        </Link>
      </div>

      <Sekcja tytul="Zamówienia do obsłużenia" obok={wszystkie("/panel/zamowienia")}>
        {czekaja.length === 0 ? (
          <Pusto>Nic nie czeka. Nowe zapytania i opłacone zamówienia pojawią się tutaj.</Pusto>
        ) : (
          <Karta>
            <ul>
              {czekaja.slice(0, 5).map((z) => (
                <Wiersz key={z.id}>
                  <Link
                    href={`/panel/zamowienia/${z.id}`}
                    className="min-w-0 flex-1 basis-60 font-bold hover:underline"
                  >
                    {numerZamowienia(z.id)}, {z.imie}
                  </Link>
                  {z.bruttoGr > 0 && <span>{zlGr(z.bruttoGr)}</span>}
                  <Status status={z.status} />
                </Wiersz>
              ))}
            </ul>
          </Karta>
        )}
      </Sekcja>

      <div className="grid gap-10 lg:grid-cols-2 lg:gap-6">
        <Sekcja tytul="Zadania" obok={wszystkie("/panel/zadania")}>
          {otwarte.length === 0 ? (
            <Pusto>Wszystko zrobione.</Pusto>
          ) : (
            <Karta>
              <ul>
                {otwarte.slice(0, 6).map((z) => (
                  <WierszZadania key={z.id} zadanie={z} zUsuwaniem={false} />
                ))}
              </ul>
            </Karta>
          )}
        </Sekcja>

        <Sekcja tytul="Nawyki na dziś" obok={wszystkie("/panel/zdrowie")}>
          {listaNawykow.length === 0 ? (
            <Pusto>Dodaj pierwszy nawyk w zakładce Zdrowie.</Pusto>
          ) : (
            <Karta>
              <ul>
                {listaNawykow.map((n) => {
                  const zrobiony = n.dni.some((d) => iso(d.data) === iso(dzisiaj));
                  return (
                    <Wiersz key={n.id}>
                      <Ptaszek
                        akcja={przelaczNawyk.bind(null, n.id, iso(dzisiaj), !zrobiony)}
                        zaznaczony={zrobiony}
                        opis={`${n.nazwa}, dziś`}
                      />
                      <span className={zrobiony ? "text-muted line-through" : ""}>{n.nazwa}</span>
                    </Wiersz>
                  );
                })}
              </ul>
            </Karta>
          )}
        </Sekcja>

        <Sekcja tytul="Najbliższe daty" obok={wszystkie("/panel/dom")}>
          {bliskie.length === 0 ? (
            <Pusto>Żadnej ważnej daty w ciągu 30 dni.</Pusto>
          ) : (
            <Karta>
              <ul>
                {bliskie.map((d) => (
                  <Wiersz key={d.id}>
                    <span className="min-w-0 flex-1">{d.nazwa}</span>
                    <span className={zalegle(d.kiedy) ? "font-bold text-red-700" : "text-muted"}>
                      {termin(d.kiedy)}
                    </span>
                  </Wiersz>
                ))}
              </ul>
            </Karta>
          )}
        </Sekcja>

        <Sekcja tytul="Notatki" obok={wszystkie("/panel/notatki")}>
          {listaNotatek.length === 0 ? (
            <Pusto>Jeszcze żadnej notatki.</Pusto>
          ) : (
            <Karta>
              <ul>
                {listaNotatek.slice(0, 5).map((n) => (
                  <Wiersz key={n.id}>
                    <Link href={`/panel/notatki/${n.id}`} className="min-w-0 flex-1 truncate hover:underline">
                      {n.tytul}
                    </Link>
                    {n.przypieta && <span className="text-sm text-muted">przypięta</span>}
                  </Wiersz>
                ))}
              </ul>
            </Karta>
          )}
        </Sekcja>
      </div>

      {listaAplikacji.length > 0 && (
        <Sekcja tytul="Aplikacje" obok={wszystkie("/panel/aplikacje")}>
          <div className="flex flex-wrap gap-3">
            {listaAplikacji.map((a) => (
              <a
                key={a.id}
                href={a.adres}
                target="_blank"
                rel="noreferrer noopener"
                className="flex min-h-11 items-center gap-2 rounded-xl border border-black/10 bg-white px-4 font-bold transition-colors hover:border-ink"
              >
                {a.ikona && <span aria-hidden>{a.ikona}</span>}
                {a.nazwa}
              </a>
            ))}
          </div>
        </Sekcja>
      )}
    </div>
  );
}
