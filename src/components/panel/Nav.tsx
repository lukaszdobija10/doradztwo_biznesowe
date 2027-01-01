"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

const ZAKLADKI = [
  ["Zamówienia", "/panel/zamowienia"],
  ["Produkty", "/panel/produkty"],
  ["Wiadomości", "/panel/wiadomosci"],
];

export default function Nav() {
  const sciezka = usePathname();
  return (
    <nav aria-label="Panel" className="flex gap-1">
      {ZAKLADKI.map(([nazwa, href]) => {
        const aktywna = sciezka.startsWith(href);
        return (
          <Link
            key={href}
            href={href}
            aria-current={aktywna ? "page" : undefined}
            className={`flex min-h-11 items-center rounded-lg px-4 transition-colors ${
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
