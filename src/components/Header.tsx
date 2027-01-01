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
        className={`${KONTENER} flex flex-wrap items-center justify-between gap-x-2 gap-y-2 py-4 lg:gap-x-6`}
      >
        <Link
          href="/"
          onClick={zamknij}
          className="inline-flex min-h-11 min-w-0 flex-1 items-center text-[clamp(13px,4.2vw,16px)] leading-tight font-bold sm:text-xl lg:flex-none lg:max-xl:text-lg"
        >
          {kontakt.firma}
        </Link>

        <button
          type="button"
          aria-expanded={otwarte}
          aria-controls="menu"
          onClick={() => setOtwarte((v) => !v)}
          aria-label={otwarte ? "Zamknij menu" : "Otwórz menu"}
          className="flex size-11 shrink-0 cursor-pointer items-center justify-center rounded-full border border-white lg:hidden"
        >
          <svg aria-hidden width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
            <path d={otwarte ? "M6 6l12 12M18 6L6 18" : "M4 7h16M4 12h16M4 17h16"} />
          </svg>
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
            {/* W telefonie ikona stoi za tekstem, żeby pozycje menu miały równą krawędź. */}
            <svg
              aria-hidden
              className="order-1 lg:order-none"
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
              <span className="order-2 inline-flex size-6 items-center justify-center rounded-full bg-lime text-sm font-bold text-lime-ink">
                {slugi.length}
              </span>
            )}
          </Link>
          {/* Bez prefetch: adres przechodzi przez proxy, które ustawia ciasteczka logowania. */}
          <Link
            href="/logowanie"
            prefetch={false}
            onClick={zamknij}
            aria-current={pathname === "/logowanie" ? "page" : undefined}
            className={`inline-flex min-h-11 items-center gap-2 ${pathname === "/logowanie" ? "text-lime" : "hover:text-lime"}`}
          >
            <svg
              aria-hidden
              className="order-1 lg:order-none"
              width="20"
              height="20"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
            >
              <path d="M12 12a4 4 0 1 0 0-8 4 4 0 0 0 0 8zM4.5 20.5c.8-3.6 3.8-5.5 7.5-5.5s6.7 1.9 7.5 5.5" />
            </svg>
            <span className="lg:max-xl:sr-only">Zaloguj się</span>
          </Link>
          <Link href="/kontakt" onClick={zamknij} className={przycisk.limonka}>
            Bezpłatna wycena
          </Link>
        </nav>
      </div>
    </header>
  );
}
