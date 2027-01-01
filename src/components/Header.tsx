"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState } from "react";
import { useKoszyk } from "@/components/Koszyk";
import { KONTENER, przycisk } from "@/components/ui";
import { kontakt, nawigacja } from "@/lib/site";

export default function Header() {
  const pathname = usePathname();
  const { slugi } = useKoszyk();
  const [otwarte, setOtwarte] = useState(false);
  const zamknij = () => setOtwarte(false);

  return (
    <header className="sticky top-0 z-50 bg-black text-white">
      <div
        className={`${KONTENER} flex flex-wrap items-center justify-between gap-x-6 gap-y-2 py-4`}
      >
        <Link
          href="/"
          onClick={zamknij}
          className="inline-flex min-h-11 items-center text-base font-bold sm:text-xl lg:max-xl:text-lg"
        >
          {kontakt.firma}
        </Link>

        <button
          type="button"
          aria-expanded={otwarte}
          aria-controls="menu"
          onClick={() => setOtwarte((v) => !v)}
          className="min-h-11 cursor-pointer rounded-full border border-white px-5 text-sm font-bold lg:hidden"
        >
          {otwarte ? "Zamknij" : "Menu"}
        </button>

        <nav
          id="menu"
          aria-label="Główna"
          className={`${
            otwarte ? "flex" : "hidden"
          } w-full flex-col items-start gap-x-4 xl:gap-x-6 gap-y-1 lg:flex lg:w-auto lg:flex-row lg:items-center`}
        >
          {nawigacja.map((n) => {
            const aktywny = pathname.startsWith(n.href);
            return (
              <Link
                key={n.href}
                href={n.href}
                onClick={zamknij}
                aria-current={pathname === n.href ? "page" : undefined}
                className={`inline-flex min-h-11 items-center border-b-2 ${
                  aktywny ? "border-lime text-lime" : "border-transparent hover:text-lime"
                }`}
              >
                {n.label}
              </Link>
            );
          })}
          <Link
            href="/koszyk"
            onClick={zamknij}
            className="inline-flex min-h-11 items-center gap-2 hover:text-lime"
          >
            <svg
              aria-hidden
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinejoin="round"
            >
              <path d="M5 8h14l1 13H4zM9 8V6a3 3 0 0 1 6 0v2" />
            </svg>
            Koszyk
            {slugi.length > 0 && (
              <span className="inline-flex size-6 items-center justify-center rounded-full bg-lime text-sm font-bold text-lime-ink">
                {slugi.length}
              </span>
            )}
          </Link>
          <Link href="/kontakt" onClick={zamknij} className={przycisk.limonka}>
            Bezpłatna wycena
          </Link>
        </nav>
      </div>
    </header>
  );
}
