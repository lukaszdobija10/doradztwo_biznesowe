"use client";

import { useActionState, useEffect, useRef } from "react";
import { przycisk } from "@/components/ui";
import { wyslijZapytanie, type StanFormularza } from "@/server/zapytanie-actions";

const POCZATEK: StanFormularza = { status: "nowy" };

const POLE = "w-full rounded-[10px] border px-4 py-3.5";
/** Ciemny na ciemnym tle (Kontakt), jasny w koszyku, spójny z resztą zakupu. */
export const STYL = {
  ciemny: {
    ramka: "rounded-lg border border-[#3d3d3d] bg-[#101a16] p-6 text-white",
    pole: `${POLE} border-[#6b7a74] bg-lime-ink text-white placeholder:text-sage aria-invalid:border-[#ff9b8a]`,
    blad: "text-[#ff9b8a]",
  },
  jasny: {
    ramka: "rounded-lg border border-line bg-panel p-6 text-ink",
    pole: `${POLE} border-[#85898c] bg-white text-ink placeholder:text-muted aria-invalid:border-[#b3261e]`,
    blad: "text-[#b3261e]",
  },
};
export type Wariant = keyof typeof STYL;

export default function ContactForm({
  cta = "Wyślij wiadomość",
  temat,
  produkty,
  wiadomoscWymagana = true,
  wariant = "ciemny",
  poWyslaniu,
}: {
  cta?: string;
  /** Slug produktu, którego dotyczy pytanie. */
  temat?: { slug: string; nazwa: string };
  /** Slugi z koszyka. */
  produkty?: string[];
  wiadomoscWymagana?: boolean;
  wariant?: Wariant;
  poWyslaniu?: () => void;
}) {
  const [stan, akcja, trwa] = useActionState(wyslijZapytanie, POCZATEK);
  const potwierdzenie = useRef<HTMLDivElement>(null);
  const wyslane = stan.status === "wyslane";

  useEffect(() => {
    if (!wyslane) return;
    potwierdzenie.current?.focus();
    poWyslaniu?.();
    // Reakcja tylko na samo wysłanie, nie na zmianę funkcji rodzica.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [wyslane]);

  const { ramka, pole, blad } = STYL[wariant];

  if (wyslane) {
    return (
      <div ref={potwierdzenie} tabIndex={-1} role="status" className={`${ramka} flex flex-col gap-3`}>
        <p className="text-2xl font-bold">Dziękuję, wiadomość dotarła.</p>
        <p>Odpowiem na podany adres e-mail w ciągu jednego dnia roboczego.</p>
      </div>
    );
  }

  const bledy = stan.bledy ?? {};
  const dane = stan.dane;

  return (
    <form action={akcja} className={`${ramka} flex flex-col gap-5`}>
      {temat && (
        <p>
          Temat: <strong>{temat.nazwa}</strong>
        </p>
      )}
      <input
        type="hidden"
        name="produkty"
        value={(produkty ?? (temat ? [temat.slug] : [])).join(",")}
      />
      {/* Pułapka na boty: człowiek tego pola nie widzi. */}
      <div aria-hidden className="hidden">
        <label>
          Strona www
          <input name="strona" tabIndex={-1} autoComplete="off" />
        </label>
      </div>

      <Pole id="imie" etykieta="Twoje imię" wariant={wariant} blad={bledy.imie}>
        <input
          id="imie"
          name="imie"
          required
          maxLength={100}
          autoComplete="name"
          defaultValue={dane?.imie}
          placeholder="Jan Kowalski"
          aria-invalid={Boolean(bledy.imie)}
          aria-describedby={bledy.imie ? "imie-blad" : undefined}
          className={pole}
        />
      </Pole>
      <Pole id="email" etykieta="Twój adres e-mail" wariant={wariant} blad={bledy.email}>
        <input
          id="email"
          name="email"
          type="email"
          required
          maxLength={200}
          autoComplete="email"
          defaultValue={dane?.email}
          placeholder="jan.kowalski@gmail.com"
          aria-invalid={Boolean(bledy.email)}
          aria-describedby={bledy.email ? "email-blad" : undefined}
          className={pole}
        />
      </Pole>
      <Pole
        id="wiadomosc"
        etykieta={wiadomoscWymagana ? "Wiadomość" : "Wiadomość (opcjonalnie)"}
        wariant={wariant}
        blad={bledy.wiadomosc}
      >
        <textarea
          id="wiadomosc"
          name="wiadomosc"
          rows={5}
          required={wiadomoscWymagana}
          maxLength={5000}
          defaultValue={dane?.wiadomosc}
          placeholder="Opowiedz o swoim problemie"
          aria-invalid={Boolean(bledy.wiadomosc)}
          aria-describedby={bledy.wiadomosc ? "wiadomosc-blad" : undefined}
          className={pole}
        />
      </Pole>

      {stan.komunikat && (
        <p role="alert" className={blad}>
          {stan.komunikat}
        </p>
      )}

      <button
        type="submit"
        disabled={trwa}
        className={`${przycisk.limonka} self-start disabled:opacity-60`}
      >
        {trwa ? "Wysyłam…" : cta}
      </button>
    </form>
  );
}

export function Pole({
  id,
  etykieta,
  blad,
  wariant,
  children,
}: {
  id: string;
  etykieta: string;
  blad?: string;
  wariant: Wariant;
  children: React.ReactNode;
}) {
  return (
    <div className="flex flex-col gap-2">
      <label htmlFor={id}>{etykieta}</label>
      {children}
      {blad && (
        <p id={`${id}-blad`} className={`text-sm ${STYL[wariant].blad}`}>
          {blad}
        </p>
      )}
    </div>
  );
}
