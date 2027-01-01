"use server";

import { z } from "zod";
import { wyslijDoMnie } from "@/lib/mail";
import {
  brutto,
  sumaBrutto,
  sumaNetto,
  znajdzProdukt,
  zl,
  type Produkt,
} from "@/lib/oferta";
import { maBaze } from "@/lib/prisma";
import { kontakt } from "@/lib/site";
import { zapiszZamowienie } from "@/server/zamowienia";

type Dane = { imie: string; email: string; wiadomosc: string };

export type StanFormularza = {
  status: "nowy" | "blad" | "wyslane";
  komunikat?: string;
  bledy?: Partial<Record<keyof Dane, string>>;
  /** Wpisane wartości, żeby po błędzie formularz się nie wyczyścił. */
  dane?: Dane;
};

const schemat = z.object({
  imie: z.string().trim().min(1, "Podaj imię.").max(100, "Imię jest za długie."),
  email: z.string().trim().max(200).pipe(z.email("Podaj poprawny adres e-mail.")),
  wiadomosc: z.string().trim().max(5000, "Wiadomość jest za długa (do 5000 znaków)."),
});

export async function wyslijZapytanie(
  _poprzedni: StanFormularza,
  form: FormData,
): Promise<StanFormularza> {
  const pole = (n: string) => String(form.get(n) ?? "");

  // Bot wypełnił ukryte pole: udajemy sukces, nic nie wysyłamy.
  if (pole("strona")) return { status: "wyslane" };

  const dane: Dane = {
    imie: pole("imie"),
    email: pole("email"),
    wiadomosc: pole("wiadomosc"),
  };

  // Nazwy i ceny bierzemy z oferty na serwerze, nie z przeglądarki.
  const produkty = [...new Set(pole("produkty").split(","))]
    .map(znajdzProdukt)
    .filter((p): p is Produkt => Boolean(p));

  const wynik = schemat.safeParse(dane);
  const bledy: StanFormularza["bledy"] = {};
  if (!wynik.success) {
    for (const b of wynik.error.issues) bledy[b.path[0] as keyof Dane] ??= b.message;
  }
  if (!dane.wiadomosc.trim() && produkty.length === 0) {
    bledy.wiadomosc = "Napisz, w czym mogę pomóc.";
  }
  if (!wynik.success || bledy.wiadomosc) {
    return { status: "blad", komunikat: "Sprawdź zaznaczone pola.", bledy, dane };
  }

  const { imie, email, wiadomosc } = wynik.data;
  const zCena = produkty.filter((p) => p.netto !== undefined);

  // Zapytanie trafia do panelu i na skrzynkę. Wystarczy, że zadziała jedno z nich.
  let zapisane = false;
  if (maBaze()) {
    try {
      zapisane = Boolean(
        await zapiszZamowienie({
          rodzaj: "ZAPYTANIE",
          imie,
          email: email.toLowerCase(),
          wiadomosc: wiadomosc || undefined,
          produkty,
        }),
      );
    } catch (e) {
      console.error("Zapytanie nie zostało zapisane w panelu.", e);
    }
  }

  const wyslane = await wyslijDoMnie({
    temat: `${produkty.length ? "Zapytanie o ofertę" : "Wiadomość ze strony"}: ${imie}`,
    odpowiedzDo: email,
    tresc: [
      `Imię: ${imie}`,
      `E-mail: ${email}`,
      ...(produkty.length
        ? [
            "",
            "Produkty:",
            ...produkty.map((p) => `- ${p.nazwa}${p.netto ? `, ${zl(brutto(p))} brutto` : ""}`),
            ...(zCena.length
              ? [`Razem: ${zl(sumaBrutto(zCena))} brutto (${zl(sumaNetto(zCena))} netto)`]
              : []),
          ]
        : []),
      "",
      wiadomosc || "(bez wiadomości)",
    ].join("\n"),
  });

  if (!wyslane && !zapisane) {
    return {
      status: "blad",
      komunikat: `Nie udało się wysłać wiadomości. Zadzwoń: ${kontakt.telefon} albo napisz na ${kontakt.email}.`,
      dane,
    };
  }
  return { status: "wyslane" };
}
