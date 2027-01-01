import type { RodzajZamowienia, StatusZamowienia } from "@/generated/prisma/enums";

export const STATUS: Record<StatusZamowienia, string> = {
  NOWE: "nowe",
  OCZEKUJE: "czeka na wpłatę",
  OPLACONE: "opłacone",
  ZREALIZOWANE: "zrealizowane",
  ANULOWANE: "anulowane",
};

export const RODZAJ: Record<RodzajZamowienia, string> = {
  ZAPYTANIE: "zapytanie",
  PRZELEW: "przelew",
  ONLINE: "online",
};

const KOLOR: Record<StatusZamowienia, string> = {
  NOWE: "bg-lime text-lime-ink",
  OCZEKUJE: "bg-amber-100 text-amber-900",
  OPLACONE: "bg-lime text-lime-ink",
  ZREALIZOWANE: "bg-black/5 text-muted",
  ANULOWANE: "bg-black/5 text-muted line-through",
};

export default function Status({ status }: { status: StatusZamowienia }) {
  return (
    <span className={`rounded-full px-3 py-1 text-xs font-bold whitespace-nowrap ${KOLOR[status]}`}>
      {STATUS[status]}
    </span>
  );
}
