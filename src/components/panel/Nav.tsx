"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";

const GRUPY = [
  {
    nazwa: "Firma",
    pozycje: [
      { label: "Start", href: "/panel" },
      { label: "Zamówienia", href: "/panel/zamowienia" },
    ],
  },
  {
    nazwa: "Praca",
    pozycje: [
      { label: "Zadania", href: "/panel/zadania" },
      { label: "Cele", href: "/panel/cele" },
      { label: "Notatki", href: "/panel/notatki" },
      { label: "Aplikacje", href: "/panel/aplikacje" },
    ],
  },
  {
    nazwa: "Życie",
    pozycje: [
      { label: "Finanse", href: "/panel/finanse" },
      { label: "Zdrowie", href: "/panel/zdrowie" },
      { label: "Dom", href: "/panel/dom" },
    ],
  },
];

export default function Nav({ nowe }: { nowe: number }) {
  const sciezka = usePathname();
  const menu = useRef<HTMLElement>(null);

  // Na telefonie menu przewija się w bok; aktywna zakładka ma być widoczna.
  useEffect(() => {
    const el = menu.current;
    const aktywna = el?.querySelector<HTMLElement>("[aria-current]");
    if (el && aktywna) el.scrollLeft = aktywna.offsetLeft - el.offsetLeft - 16;
  }, [sciezka]);

  return (
    <nav
      ref={menu}
      aria-label="Panel"
      className="flex gap-1 overflow-x-auto lg:flex-col lg:gap-6 lg:overflow-visible"
    >
      {GRUPY.map((g) => (
        <div key={g.nazwa} className="flex gap-1 lg:flex-col">
          <p className="hidden px-3 pb-1 text-sm text-white/55 lg:block">{g.nazwa}</p>
          {g.pozycje.map((p) => {
            const aktywna =
              p.href === "/panel" ? sciezka === p.href : sciezka.startsWith(p.href);
            return (
              <Link
                key={p.href}
                href={p.href}
                aria-current={aktywna ? "page" : undefined}
                className={`flex min-h-11 items-center justify-between gap-2 rounded-lg px-3 whitespace-nowrap transition-colors ${
                  aktywna ? "bg-lime font-bold text-lime-ink" : "text-white hover:bg-white/10"
                }`}
              >
                {p.label}
                {p.href === "/panel/zamowienia" && nowe > 0 && (
                  <span
                    className={`rounded-full px-2 text-sm font-bold ${
                      aktywna ? "bg-lime-ink text-white" : "bg-lime text-lime-ink"
                    }`}
                  >
                    {nowe}
                  </span>
                )}
              </Link>
            );
          })}
        </div>
      ))}
    </nav>
  );
}
