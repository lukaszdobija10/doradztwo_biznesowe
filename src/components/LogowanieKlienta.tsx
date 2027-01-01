"use client";

import { useActionState } from "react";

import { przycisk } from "@/components/ui";
import { poprosOLink, type StanLogowania } from "@/server/klient-actions";

/** Prośba o link do logowania w planerze. */
export default function LogowanieKlienta() {
  const [stan, akcja, trwa] = useActionState<StanLogowania, FormData>(poprosOLink, {});

  if (stan.wyslane) {
    return (
      <div role="status" className="flex flex-col gap-4 rounded-lg bg-panel p-6 text-lg">
        <p>
          Jeśli z adresu <strong className="break-words">{stan.wyslane}</strong> kupiono planer, za chwilę
          przyjdzie tam link do logowania. Działa godzinę.
        </p>
        <p className="text-base text-muted">Nie ma go? Sprawdź folder ze spamem i adres podany w zamówieniu.</p>
      </div>
    );
  }
  return (
    <form action={akcja} className="flex flex-col items-start gap-5">
      <label className="flex w-full flex-col gap-2">
        <span className="font-bold">Adres e-mail z zamówienia</span>
        <input
          name="email"
          type="email"
          required
          maxLength={200}
          autoComplete="email"
          aria-describedby={stan.blad ? "email-blad" : undefined}
          className="min-h-12 w-full rounded-lg border border-ink bg-white px-4 text-lg"
        />
      </label>
      {stan.blad && (
        <p id="email-blad" role="alert" className="text-[#b3261e]">
          {stan.blad}
        </p>
      )}
      <button type="submit" disabled={trwa} className={`${przycisk.limonka} disabled:opacity-60`}>
        {trwa ? "Wysyłam…" : "Wyślij link do logowania"}
      </button>
    </form>
  );
}
