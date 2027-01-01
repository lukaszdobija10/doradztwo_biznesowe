"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const ZAKLADKI = [
  ["Zamówienia", "/panel/zamowienia"],
  ["Produkty", "/panel/produkty"],
  ["Wiadomości", "/panel/wiadomosci"],
  ["Planer", "/planer"],
  ["Karty", "/panel/karty"],
];

export default function Nav() {
  const sciezka = usePathname();
  return (
    <nav aria-label="Panel" className="flex gap-1 overflow-x-auto">
      {ZAKLADKI.map(([nazwa, href]) => {
        const aktywna = sciezka.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={aktywna ? "page" : undefined}
            className={`flex min-h-11 items-center rounded-lg px-2 text-sm transition-colors sm:px-4 sm:text-base ${
              aktywna ? "bg-lime font-bold text-lime-ink" : "text-white hover:bg-white/10"
            }`}
          >
            {nazwa}
          </Link>
        );
      })}
    </nav>
  );
}
