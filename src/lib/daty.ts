/** Daty w panelu liczymy według czasu w Polsce, także gdy serwer działa w UTC. */
const format = (opcje: Intl.DateTimeFormatOptions) =>
  new Intl.DateTimeFormat("pl-PL", { timeZone: "Europe/Warsaw", ...opcje });

const CHWILA = format({ day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
const MIESIAC = format({ month: "long", year: "numeric" });
const ISO = new Intl.DateTimeFormat("sv-SE", { timeZone: "Europe/Warsaw" });

export const chwila = (data: Date) => CHWILA.format(data);

/** Granice bieżącego miesiąca i jego nazwa. */
export function miesiac() {
  const [rok, nr] = ISO.format(new Date()).split("-").map(Number);
  const od = new Date(Date.UTC(rok, nr - 1, 1));
  return { od, do: new Date(Date.UTC(rok, nr, 1)), nazwa: MIESIAC.format(od) };
}
