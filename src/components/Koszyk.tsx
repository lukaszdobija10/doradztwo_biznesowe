"use client";

import Link from "next/link";
import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useSyncExternalStore,
  type ReactNode,
} from "react";
import { przycisk } from "@/components/ui";
import { doKoszyka, znajdzProdukt } from "@/lib/oferta";

const KLUCZ = "ld-koszyk";
const ZMIANA = "ld-koszyk-zmiana";

type KoszykCtx = {
  slugi: string[];
  dodaj: (slug: string) => void;
  usun: (slug: string) => void;
  wyczysc: () => void;
  /** false, dopóki przeglądarka nie odczyta zapisanego koszyka. */
  gotowy: boolean;
};

const Ctx = createContext<KoszykCtx | null>(null);

function odczytaj(surowe: string | null): string[] {
  try {
    const dane: unknown = JSON.parse(surowe ?? "[]");
    if (!Array.isArray(dane)) return [];
    // Produkt mógł zniknąć z oferty od ostatniej wizyty.
    return dane.filter((s): s is string => {
      const p = typeof s === "string" ? znajdzProdukt(s) : undefined;
      return Boolean(p && doKoszyka(p));
    });
  } catch {
    return [];
  }
}

function subskrybuj(cb: () => void) {
  window.addEventListener("storage", cb);
  window.addEventListener(ZMIANA, cb);
  return () => {
    window.removeEventListener("storage", cb);
    window.removeEventListener(ZMIANA, cb);
  };
}

export function KoszykProvider({ children }: { children: ReactNode }) {
  const surowe = useSyncExternalStore(
    subskrybuj,
    () => localStorage.getItem(KLUCZ) ?? "[]",
    () => null,
  );

  const zapisz = useCallback((zmien: (s: string[]) => string[]) => {
    localStorage.setItem(
      KLUCZ,
      JSON.stringify(zmien(odczytaj(localStorage.getItem(KLUCZ)))),
    );
    window.dispatchEvent(new Event(ZMIANA));
  }, []);

  const wartosc = useMemo<KoszykCtx>(
    () => ({
      slugi: odczytaj(surowe),
      gotowy: surowe !== null,
      dodaj: (slug) => zapisz((s) => (s.includes(slug) ? s : [...s, slug])),
      usun: (slug) => zapisz((s) => s.filter((x) => x !== slug)),
      wyczysc: () => zapisz(() => []),
    }),
    [surowe, zapisz],
  );

  return <Ctx value={wartosc}>{children}</Ctx>;
}

export function useKoszyk() {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useKoszyk musi być użyty wewnątrz <KoszykProvider>");
  return ctx;
}

export function PrzyciskKoszyka({
  slug,
  wariant = "obrys",
}: {
  slug: string;
  wariant?: "obrys" | "limonka";
}) {
  const { slugi, dodaj } = useKoszyk();

  if (slugi.includes(slug)) {
    return (
      <Link href="/koszyk" className={przycisk[wariant]}>
        W koszyku. Przejdź
      </Link>
    );
  }
  return (
    <button type="button" onClick={() => dodaj(slug)} className={przycisk[wariant]}>
      Do koszyka
    </button>
  );
}
