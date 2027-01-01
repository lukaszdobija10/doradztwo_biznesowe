"use client";

import { useActionState, useEffect, useRef, useState } from "react";
import { POLE, Pole } from "@/components/ContactForm";
import { przycisk } from "@/components/ui";
import { zlozZamowienie, type StanZamowienia } from "@/server/zamowienie-actions";

const POCZATEK: StanZamowienia = { status: "nowy" };

export default function FormularzZamowienia({
  sposob,
  produkty,
  regulamin,
  zEbookiem,
  poZlozeniu,
}: {
  sposob: "przelew" | "online";
  produkty: string[];
  regulamin: string;
  zEbookiem: boolean;
  poZlozeniu: () => void;
}) {
  const [stan, akcja, trwa] = useActionState(zlozZamowienie, POCZATEK);
  const [faktura, setFaktura] = useState<"" | "firma" | "prywatna">("");
  const przeniesione = useRef(false);

  useEffect(() => {
    if (!stan.adres || przeniesione.current) return;
    przeniesione.current = true;
    // Najpierw przejście, potem czyszczenie: pusty koszyk odmontowuje formularz.
    window.location.assign(stan.adres);
    poZlozeniu();
  }, [stan.adres, poZlozeniu]);

  const bledy = stan.bledy ?? {};
  const dane = stan.dane;
  const zajete = trwa || stan.status === "zlozone";

  const pole = (
    id: "imie" | "email" | "firma" | "nip" | "adresFirmy",
    etykieta: string,
    opcje: React.ComponentProps<"input"> = {},
  ) => (
    <Pole id={id} etykieta={etykieta} blad={bledy[id]}>
      <input
        id={id}
        name={id}
        defaultValue={dane?.[id]}
        aria-invalid={Boolean(bledy[id])}
        aria-describedby={bledy[id] ? `${id}-blad` : undefined}
        className={POLE}
        {...opcje}
      />
    </Pole>
  );

  const zgoda = (id: "regulamin" | "cyfrowe", tresc: React.ReactNode) => (
    <div>
      <label className="flex items-start gap-3">
        <input
          type="checkbox"
          name={id}
          value="tak"
          required
          defaultChecked={dane?.[id] === "tak"}
          aria-describedby={bledy[id] ? `${id}-blad` : undefined}
          className="mt-1 size-5 shrink-0 accent-lime"
        />
        <span className="text-sm leading-relaxed">{tresc}</span>
      </label>
      {bledy[id] && (
        <p id={`${id}-blad`} className="mt-1 text-sm text-[#ff9b8a]">
          {bledy[id]}
        </p>
      )}
    </div>
  );

  return (
    <form
      action={akcja}
      className="flex flex-col gap-5 rounded-lg border border-[#3d3d3d] bg-[#101a16] p-6 text-white"
    >
      <input type="hidden" name="produkty" value={produkty.join(",")} />
      <input type="hidden" name="sposob" value={sposob} />
      {/* Pułapka na boty: człowiek tego pola nie widzi. */}
      <div aria-hidden className="hidden">
        <label>
          Strona www
          <input name="strona" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      {pole("imie", "Imię i nazwisko", { required: true, maxLength: 100, autoComplete: "name" })}
      {pole("email", "Adres e-mail", {
        type: "email",
        required: true,
        maxLength: 200,
        autoComplete: "email",
      })}

      <fieldset className="flex flex-col gap-1">
        <legend className="mb-1">Faktura</legend>
        {(
          [
            ["", "Nie potrzebuję"],
            ["firma", "Na firmę"],
            ["prywatna", "Na osobę prywatną"],
          ] as const
        ).map(([wartosc, nazwa]) => (
          <label key={wartosc} className="flex min-h-11 cursor-pointer items-center gap-3">
            <input
              type="radio"
              name="faktura"
              value={wartosc}
              // Nie `checked`: po błędzie przeglądarka czyści formularz do wartości
              // domyślnych, więc wybór musi być właśnie nią.
              defaultChecked={faktura === wartosc}
              onChange={() => setFaktura(wartosc)}
              className="size-5 accent-lime"
            />
            {nazwa}
          </label>
        ))}
      </fieldset>
      {faktura === "firma" && (
        <>
          {pole("firma", "Nazwa firmy", { required: true, maxLength: 200, autoComplete: "organization" })}
          {pole("nip", "NIP", { required: true, maxLength: 20, inputMode: "numeric" })}
        </>
      )}
      {faktura &&
        pole("adresFirmy", "Adres do faktury (ulica, kod, miejscowość)", {
          required: true,
          maxLength: 300,
          autoComplete: "street-address",
        })}

      <Pole id="wiadomosc" etykieta="Uwagi (opcjonalnie)" blad={bledy.wiadomosc}>
        <textarea
          id="wiadomosc"
          name="wiadomosc"
          rows={3}
          maxLength={5000}
          defaultValue={dane?.wiadomosc}
          className={POLE}
        />
      </Pole>

      {zgoda(
        "regulamin",
        <>
          Akceptuję{" "}
          <a href={regulamin} target="_blank" rel="noreferrer" className="underline">
            regulamin
          </a>
          . Jak używam Twoich danych, opisuje{" "}
          <a href="/polityka-prywatnosci" target="_blank" rel="noreferrer" className="underline">
            polityka prywatności
          </a>
          .
        </>,
      )}
      {zEbookiem &&
        zgoda(
          "cyfrowe",
          "Chcę dostać e-book przed upływem 14 dni i wiem, że po jego dostarczeniu tracę prawo odstąpienia od umowy.",
        )}

      {stan.komunikat && (
        <p role="alert" className="text-[#ff9b8a]">
          {stan.komunikat}
        </p>
      )}

      <button
        type="submit"
        disabled={zajete}
        className={`${przycisk.limonka} self-start disabled:opacity-60`}
      >
        {zajete ? "Składam zamówienie…" : "Zamawiam z obowiązkiem zapłaty"}
      </button>
    </form>
  );
}
