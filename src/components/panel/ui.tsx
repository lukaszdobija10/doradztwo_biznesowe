import type { ReactNode } from "react";

export const POLE =
  "h-12 min-w-0 rounded-lg border border-black/15 bg-white px-3 py-2.5 outline-none focus:border-lime-ink";
export const PRZYCISK =
  "min-h-11 cursor-pointer rounded-full bg-lime px-6 py-2.5 font-bold text-lime-ink transition-colors hover:bg-lime-bright";
export const PRZYCISK_OBRYS =
  "min-h-11 cursor-pointer rounded-full border border-black/25 px-5 py-2 text-sm font-bold transition-colors hover:border-ink";
export const FORMULARZ = "rounded-xl border border-black/10 bg-white p-4";

export function Tytul({ children, opis }: { children: ReactNode; opis?: string }) {
  return (
    <div>
      <h1 className="text-[32px] font-bold leading-tight">{children}</h1>
      {opis && <p className="mt-2 text-muted">{opis}</p>}
    </div>
  );
}

export function Sekcja({
  tytul,
  obok,
  children,
}: {
  tytul: string;
  obok?: ReactNode;
  children: ReactNode;
}) {
  return (
    <section className="min-w-0">
      <div className="mb-4 flex items-baseline justify-between gap-4">
        <h2 className="text-xl font-bold">{tytul}</h2>
        {obok}
      </div>
      {children}
    </section>
  );
}

export function Karta({ children }: { children: ReactNode }) {
  return <div className="rounded-xl border border-black/10 bg-white px-4">{children}</div>;
}

export function Wiersz({ children }: { children: ReactNode }) {
  return (
    <li className="flex flex-wrap items-center gap-x-4 gap-y-2 border-b border-black/5 py-3 last:border-0">
      {children}
    </li>
  );
}

export function Pusto({ children }: { children: ReactNode }) {
  return (
    <p className="rounded-xl border border-dashed border-black/15 bg-white/50 p-5 text-sm text-muted">
      {children}
    </p>
  );
}

export function Licznik({
  wartosc,
  opis,
  wyroznij = false,
}: {
  wartosc: ReactNode;
  opis: string;
  wyroznij?: boolean;
}) {
  return (
    <div
      className={`h-full rounded-xl border bg-white p-4 sm:p-5 ${wyroznij ? "border-2 border-lime" : "border-black/10"}`}
    >
      <p className="text-xl font-bold leading-none whitespace-nowrap sm:text-2xl xl:text-[28px]">{wartosc}</p>
      <p className="mt-2 text-sm text-muted">{opis}</p>
    </div>
  );
}

/** Podpis nad polem; pola daty nie mają placeholdera. */
export function Etykieta({ tekst, children }: { tekst: string; children: ReactNode }) {
  return (
    <label className="flex min-w-0 flex-col gap-1 text-sm text-muted [&>*]:text-base [&>*]:text-ink">
      {tekst}
      {children}
    </label>
  );
}
