/** Plik idzie z przeglądarki w kawałkach: akcje serwera przyjmują do 1 MB. */
export const KAWALEK = 900_000;
export const MAKS_PLIK = 50_000_000;

/** 3812345 → „3,8 MB”. */
export const rozmiarPliku = (b: number) =>
  `${(b / 1_000_000).toLocaleString("pl-PL", { maximumFractionDigits: 1, minimumFractionDigits: 1 })} MB`;
