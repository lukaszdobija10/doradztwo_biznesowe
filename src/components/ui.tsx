import Image from "next/image";
import Link from "next/link";
import type { ReactNode } from "react";
import type { Pytanie } from "@/lib/site";

export const KONTENER = "mx-auto w-full max-w-[1248px] px-6";

const PIGULKA =
  "inline-flex min-h-12 cursor-pointer items-center justify-center rounded-full px-8 py-3 text-center text-sm font-bold transition-colors";
export const przycisk = {
  limonka: `${PIGULKA} bg-lime text-lime-ink hover:bg-lime-bright`,
  obrys: `${PIGULKA} border border-ink text-ink hover:bg-ink hover:text-white`,
  ciemny: `${PIGULKA} bg-lime-ink text-white hover:bg-ink`,
};

export function Kreska() {
  return <div aria-hidden className="h-1.5 w-20 bg-lime" />;
}

export function Naglowek({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-col gap-4">
      <Kreska />
      <h2 className="text-[clamp(32px,4vw,48px)] font-bold leading-[1.2] text-balance">
        {children}
      </h2>
    </div>
  );
}

export function Sekcja({
  children,
  id,
  tlo = "bialy",
}: {
  children: ReactNode;
  id?: string;
  tlo?: "bialy" | "panel" | "grafit";
}) {
  const klasa = { bialy: "bg-white", panel: "bg-panel", grafit: "bg-ink text-white" }[tlo];
  return (
    <section id={id} className={klasa}>
      <div className={`${KONTENER} flex flex-col gap-10 py-16 md:py-[104px]`}>{children}</div>
    </section>
  );
}

export function Hero({
  tytul,
  opis,
  przyciskTekst,
  href,
  zdjecie,
  alt,
  kadr,
}: {
  tytul: string;
  opis: string;
  przyciskTekst: string;
  href: string;
  zdjecie: string;
  alt: string;
  kadr: string;
}) {
  return (
    <section className="relative bg-ink text-white">
      <div
        className={`${KONTENER} flex items-center pb-10 pt-14 min-[860px]:min-h-[620px] min-[860px]:py-24`}
      >
        <div className="flex flex-col items-start gap-8 min-[860px]:w-[46%] min-[860px]:max-w-[560px]">
          <Kreska />
          <h1 className="text-[clamp(36px,4.2vw,56px)] font-bold leading-[1.15] text-balance">
            {tytul}
          </h1>
          <p className="text-lg">{opis}</p>
          <Link href={href} className={przycisk.limonka}>
            {przyciskTekst}
          </Link>
        </div>
      </div>
      <div className="hero-pas" aria-hidden />
      <div className="hero-foto">
        <Image
          src={zdjecie}
          alt={alt}
          fill
          preload
          sizes="(min-width: 860px) 50vw, 100vw"
          className="object-cover"
          style={{ objectPosition: kadr }}
        />
      </div>
    </section>
  );
}

/** Ciemny pas z tytułem na podstronach bez zdjęcia. */
export function Pas({ tytul, opis }: { tytul: string; opis?: string }) {
  return (
    <section className="bg-ink text-white">
      <div className={`${KONTENER} flex flex-col gap-6 py-14 md:py-20`}>
        <Kreska />
        <h1 className="max-w-[880px] text-[clamp(36px,4.2vw,56px)] font-bold leading-[1.15] text-balance">
          {tytul}
        </h1>
        {opis && <p className="max-w-[720px] text-lg">{opis}</p>}
      </div>
    </section>
  );
}

export function Wezwanie({
  tytul,
  przyciskTekst,
  href,
}: {
  tytul: string;
  przyciskTekst: string;
  href: string;
}) {
  return (
    <section className="bg-lime text-lime-ink">
      <div className={`${KONTENER} flex flex-col items-start gap-10 py-16 md:py-28`}>
        <h2 className="max-w-[880px] text-[clamp(34px,4.6vw,64px)] font-bold leading-[1.15] text-balance">
          {tytul}
        </h2>
        <Link href={href} className={przycisk.ciemny}>
          {przyciskTekst}
        </Link>
      </div>
    </section>
  );
}

export function Kroki({ lista }: { lista: { tytul: string; opis: string }[] }) {
  return (
    <ol className="grid gap-4 min-[860px]:grid-cols-2 min-[860px]:gap-x-0 xl:grid-cols-4">
      {lista.map((k, i) => (
        <li
          key={k.tytul}
          className="krok flex flex-col gap-3 rounded-lg bg-panel p-6 min-[860px]:rounded-none min-[860px]:px-14 min-[860px]:py-8"
        >
          <span aria-hidden className="text-[40px] font-bold leading-[1.2]">
            0{i + 1}
          </span>
          <h3 className="text-2xl font-bold">{k.tytul}</h3>
          <p className="text-muted">{k.opis}</p>
        </li>
      ))}
    </ol>
  );
}

export function Akordeon({ lista }: { lista: Pytanie[] }) {
  return (
    <div className="flex min-w-0 flex-1 flex-col gap-4">
      {lista.map((p) => (
        <details key={p.pytanie} className="group rounded-lg border border-line bg-white">
          <summary className="flex min-h-16 cursor-pointer list-none items-center justify-between gap-4 px-5 py-4 text-lg font-bold">
            {p.pytanie}
            <svg
              aria-hidden
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.5"
              className="shrink-0 transition-transform group-open:rotate-180"
            >
              <path d="M5 9l7 7 7-7" />
            </svg>
          </summary>
          <p className="px-5 pb-5 text-muted">{p.odpowiedz}</p>
        </details>
      ))}
    </div>
  );
}

export function ListaPunktow({ punkty }: { punkty: { tytul: string; opis?: string }[] }) {
  return (
    <ul className="flex flex-col">
      {punkty.map((p) => (
        <li key={p.tytul} className="flex items-start gap-4 border-t border-line py-4 text-lg">
          <span aria-hidden className="mt-2 size-3 shrink-0 bg-lime" />
          <span>
            <span className={p.opis ? "font-bold" : undefined}>{p.tytul}</span>
            {p.opis && <span className="block">{p.opis}</span>}
          </span>
        </li>
      ))}
    </ul>
  );
}
