import "server-only";

export const GODZINA = 3_600_000;
const wyslane = new Map<string, number[]>();

/** Limity wysyłki maili. Zlicza w pamięci procesu, więc ponowne uruchomienie strony zeruje liczniki. */
export function wolno(limity: [klucz: string, ile: number, okres: number][]) {
  const teraz = Date.now();
  for (const [k, czasy] of wyslane) if (teraz - czasy[czasy.length - 1] > 24 * GODZINA) wyslane.delete(k);
  const ok = limity.every(([k, ile, okres]) => (wyslane.get(k) ?? []).filter((t) => teraz - t < okres).length < ile);
  if (ok) for (const [k] of limity) wyslane.set(k, [...(wyslane.get(k) ?? []).filter((t) => teraz - t < 24 * GODZINA), teraz]);
  return ok;
}
