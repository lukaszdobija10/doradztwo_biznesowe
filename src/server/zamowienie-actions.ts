"use server";

import { redirect } from "next/navigation";
import { z } from "zod";

import { sposoby } from "@/lib/sklep";
import { mozeZaplacic } from "@/lib/oferta";
import { kontakt } from "@/lib/site";
import { produktyZListy } from "@/server/oferta";
import {
  adresPlatnosci,
  powiadomONowym,
  zamowieniePoTokenie,
  zapiszZamowienie,
} from "@/server/zamowienia";

const POLA = ["imie", "email", "firma", "nip", "adresFirmy", "wiadomosc"] as const;
type Pole = (typeof POLA)[number] | "regulamin" | "cyfrowe";

export type StanZamowienia = {
  status: "nowy" | "blad" | "zlozone";
  komunikat?: string;
  bledy?: Partial<Record<Pole, string>>;
  /** Wpisane wartości, żeby po błędzie formularz się nie wyczyścił. */
  dane?: Partial<Record<Pole, string>>;
  /** Dokąd przejść po złożeniu: strona zamówienia albo płatność. */
  adres?: string;
};

/** Suma kontrolna NIP. */
function poprawnyNip(nip: string) {
  if (!/^\d{10}$/.test(nip)) return false;
  const suma = [6, 5, 7, 2, 3, 4, 5, 6, 7].reduce((s, w, i) => s + w * Number(nip[i]), 0);
  return suma % 11 === Number(nip[9]);
}

const schemat = z
  .object({
    sposob: z.enum(["przelew", "online"]),
    faktura: z.enum(["", "firma", "prywatna"]),
    imie: z.string().trim().min(1, "Podaj imię i nazwisko.").max(100, "Imię jest za długie."),
    email: z.string().trim().toLowerCase().max(200).pipe(z.email("Podaj poprawny adres e-mail.")),
    firma: z.string().trim().max(200, "Nazwa jest za długa."),
    nip: z
      .string()
      .transform((v) => v.replace(/^PL|[\s-]/gi, ""))
      .refine((v) => v === "" || poprawnyNip(v), "Ten NIP jest nieprawidłowy, sprawdź cyfry."),
    adresFirmy: z.string().trim().max(300, "Adres jest za długi."),
    wiadomosc: z.string().trim().max(5000, "Wiadomość jest za długa (do 5000 znaków)."),
    regulamin: z.literal("tak", "Zaakceptuj regulamin, żeby złożyć zamówienie."),
    cyfrowe: z.string(),
  })
  .superRefine((d, ctx) => {
    if (d.faktura === "firma" && !d.firma)
      ctx.addIssue({ code: "custom", path: ["firma"], message: "Podaj nazwę firmy do faktury." });
    if (d.faktura === "firma" && !d.nip)
      ctx.addIssue({ code: "custom", path: ["nip"], message: "Podaj NIP do faktury." });
    if (d.faktura && !d.adresFirmy)
      ctx.addIssue({ code: "custom", path: ["adresFirmy"], message: "Podaj adres do faktury." });
  });

export async function zlozZamowienie(
  _poprzedni: StanZamowienia,
  form: FormData,
): Promise<StanZamowienia> {
  const pole = (n: string) => String(form.get(n) ?? "");
  const dane = Object.fromEntries(
    [...POLA, "regulamin", "cyfrowe"].map((n) => [n, pole(n)]),
  ) as Record<Pole, string>;
  const blad = (komunikat: string, bledy?: StanZamowienia["bledy"]): StanZamowienia => ({
    status: "blad",
    komunikat,
    bledy,
    dane,
  });

  // Ukryte pole wypełniają tylko boty.
  if (pole("strona")) return blad("Nie udało się złożyć zamówienia.");

  // Produkty i ceny bierzemy z oferty na serwerze, nie z przeglądarki.
  const produkty = await produktyZListy(pole("produkty"), true);
  if (produkty.length === 0) return blad("Koszyk jest pusty.");

  if (!mozeZaplacic(produkty)) {
    return blad("Od razu kupisz tylko e-booki. W sprawie usług wyślij zapytanie.");
  }

  const wynik = schemat.safeParse({ ...dane, sposob: pole("sposob"), faktura: pole("faktura") });
  const bledy: StanZamowienia["bledy"] = {};
  if (!wynik.success) for (const b of wynik.error.issues) bledy[b.path[0] as Pole] ??= b.message;
  if (produkty.some((p) => p.kategoria === "ebooki") && dane.cyfrowe !== "tak") {
    bledy.cyfrowe = "Bez tej zgody nie mogę wysłać e-booka od razu.";
  }
  if (!wynik.success || bledy.cyfrowe) return blad("Sprawdź zaznaczone pola.", bledy);

  const { sposob, faktura, firma, nip, adresFirmy, wiadomosc, imie, email } = wynik.data;
  if (!(await sposoby()).includes(sposob)) return blad("Ten sposób płatności jest teraz niedostępny.");

  let zamowienie;
  try {
    zamowienie = await zapiszZamowienie({
      rodzaj: sposob === "online" ? "ONLINE" : "PRZELEW",
      imie,
      email,
      // Faktura dla osoby prywatnej: imię i nazwisko z zamówienia, bez NIP-u.
      firma: faktura === "firma" ? firma : faktura === "prywatna" ? imie : undefined,
      nip: faktura === "firma" ? nip : undefined,
      adresFirmy: faktura ? adresFirmy : undefined,
      wiadomosc: wiadomosc || undefined,
      zgodaCyfrowa: dane.cyfrowe === "tak",
      produkty,
    });
  } catch (e) {
    console.error("Zamówienie nie zostało zapisane.", e);
    return blad(`Nie udało się złożyć zamówienia. Zadzwoń: ${kontakt.telefon} albo napisz na ${kontakt.email}.`);
  }
  if (!zamowienie) return blad("Za dużo zamówień z tego adresu. Spróbuj za godzinę albo zadzwoń.");

  await powiadomONowym(zamowienie);

  let adres = `/zamowienie/${zamowienie.token}`;
  if (sposob === "online") {
    try {
      adres = await adresPlatnosci(zamowienie);
    } catch (e) {
      // Zamówienie już jest; na jego stronie czeka przycisk ponowienia płatności.
      console.error("Stripe: nie udało się rozpocząć płatności.", e);
      adres += "?platnosc=blad";
    }
  }
  return { status: "zlozone", adres };
}

/** Przycisk „Zapłać” na stronie zamówienia. */
export async function zaplac(token: string) {
  const zamowienie = await zamowieniePoTokenie(token);
  if (!zamowienie) redirect("/");
  let adres: string;
  try {
    adres = await adresPlatnosci(zamowienie);
  } catch (e) {
    console.error("Stripe: nie udało się rozpocząć płatności.", e);
    adres = `/zamowienie/${token}?platnosc=blad`;
  }
  redirect(adres);
}
