/** 12345 → „123,45 zł”. Kwoty w bazie są w groszach. */
export const zlGr = (grosze: number) =>
  `${(grosze / 100).toLocaleString("pl-PL", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  })} zł`;
