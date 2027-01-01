"use client";

import { useActionState } from "react";

import { POLE, PRZYCISK_OBRYS } from "@/components/panel/ui";

/** Wysyła e-booki jeszcze raz; przy okazji można poprawić literówkę w adresie. */
export default function WyslijPonownie({
  akcja,
  email,
  wyslane,
}: {
  akcja: (poprzedni: string, form: FormData) => Promise<string>;
  email: string;
  wyslane?: string;
}) {
  const [komunikat, wyslij, trwa] = useActionState(akcja, "");
  return (
    <form action={wyslij} className="space-y-3">
      <p className={wyslane ? "text-sm text-muted" : "rounded-lg bg-amber-50 p-3 text-amber-950"}>
        {wyslane ? `Wysłany ${wyslane}.` : "Jeszcze nie wysłany. Wyślij go teraz."}
      </p>
      <div className="flex flex-wrap gap-3">
        <input
          key={email}
          name="email"
          type="email"
          required
          defaultValue={email}
          aria-label="Adres e-mail klienta"
          className={`${POLE} flex-1 basis-56`}
        />
        <button type="submit" disabled={trwa} className={`${PRZYCISK_OBRYS} disabled:opacity-60`}>
          {trwa ? "Wysyłam…" : wyslane ? "Wyślij ponownie" : "Wyślij e-book"}
        </button>
      </div>
      <p role="status" className="text-sm">
        {!trwa && komunikat}
      </p>
    </form>
  );
}
