/** 12345 → „123,45 zł”. Kwoty w bazie są w groszach. */
export const zlGr = (grosze: number) =>
  `${(grosze / 100).toLocaleString("pl-PL", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })} zł`;

/** „1 234,50” → 123450; null, gdy to nie jest dodatnia kwota. */
export function naGrosze(tekst: string): number | null {
  const czyste = tekst.replace(/[\s\u00a0]|zł$/g, "").replace(",", ".");
  if (!/^\d{1,6}(\.\d{1,2})?$/.test(czyste)) return null;
  return Math.round(Number(czyste) * 100) || null;
}

/** 123450 → „1234,50”, do pola formularza. */
export const doPola = (grosze: number | null | undefined) =>
  grosze == null ? "" : (grosze / 100).toFixed(2).replace(".", ",").replace(",00", "");
