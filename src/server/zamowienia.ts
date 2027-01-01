import "server-only";

import { randomBytes } from "node:crypto";

import type { RodzajZamowienia } from "@/generated/prisma/enums";
import { chwila } from "@/lib/daty";
import { SLUG_KART } from "@/lib/karty";
import { zlGr } from "@/lib/kwoty";
import { wyslijDoKlienta, wyslijDoMnie } from "@/lib/mail";
import { brutto, wyliczenie, type Produkt } from "@/lib/oferta";
import { SLUG_PLANERA } from "@/lib/planer";
import { prisma } from "@/lib/prisma";
import { adresStrony, daneDoPrzelewu, numerZamowienia, regulaminUrl, stripe } from "@/lib/sklep";
import { blokiDostepu, blokiPlanera, zgodaEbook, zgodaPlaner, type Blok } from "@/lib/wiadomosci";
import { linkDoPlanera } from "@/server/klient";
import { plikiProduktow, trescPliku, type OpisPliku } from "@/server/pliki";
import { mailDoKlienta } from "@/server/wiadomosci";

export type NoweZamowienie = {
  rodzaj: RodzajZamowienia;
  imie: string;
  email: string;
  wiadomosc?: string;
  firma?: string;
  nip?: string;
  adresFirmy?: string;
  zgodaCyfrowa?: boolean;
  produkty: Produkt[];
};

/** Tyle zgłoszeń z jednego adresu e-mail przyjmujemy w ciągu godziny. */
const LIMIT_NA_GODZINE = 5;

/** Zapisuje zamówienie lub zapytanie. `null` oznacza przekroczony limit. */
export async function zapiszZamowienie(dane: NoweZamowienie) {
  const { produkty, zgodaCyfrowa, ...klient } = dane;
  const teraz = new Date();

  const ostatnie = await prisma.zamowienie.count({
    where: { email: klient.email, utworzone: { gt: new Date(teraz.getTime() - 3_600_000) } },
  });
  if (ostatnie >= LIMIT_NA_GODZINE) return null;

  const pozycje = produkty.map((p) => ({
    slug: p.slug,
    nazwa: p.nazwa,
    nettoGr: Math.round((p.netto ?? 0) * 100),
    bruttoGr: Math.round(brutto(p) * 100),
  }));
  const platne = klient.rodzaj !== "ZAPYTANIE";

  return prisma.zamowienie.create({
    data: {
      ...klient,
      token: randomBytes(24).toString("base64url"),
      status: platne ? "OCZEKUJE" : "NOWE",
      nettoGr: pozycje.reduce((s, p) => s + p.nettoGr, 0),
      bruttoGr: pozycje.reduce((s, p) => s + p.bruttoGr, 0),
      regulaminO: platne ? teraz : null,
      cyfroweO: platne && zgodaCyfrowa ? teraz : null,
      pozycje: { create: pozycje },
    },
    include: { pozycje: true },
  });
}

export const zamowieniePoTokenie = (token: string) =>
  prisma.zamowienie.findUnique({ where: { token }, include: { pozycje: true } });

export type PelneZamowienie = NonNullable<Awaited<ReturnType<typeof zamowieniePoTokenie>>>;

const adresZamowienia = (z: { token: string }) => `${adresStrony()}/zamowienie/${z.token}`;

const listaPozycji = (z: PelneZamowienie) => [
  ...z.pozycje.map((p) => `- ${p.nazwa}, ${zlGr(p.bruttoGr)} brutto`),
  `Razem: ${zlGr(z.bruttoGr)} brutto (${zlGr(z.nettoGr)} netto)`,
];

const daneFaktury = (z: PelneZamowienie) =>
  z.firma
    ? [`Faktura: ${z.firma}, NIP ${z.nip}, ${z.adresFirmy}`]
    : ["Kupujący: osoba prywatna"];

const blokPozycji = (z: PelneZamowienie): Blok => ({
  typ: "pozycje",
  pozycje: z.pozycje.map((p) => [p.nazwa, zlGr(p.bruttoGr)]),
  razem: zlGr(z.bruttoGr),
  netto: zlGr(z.nettoGr),
});

const blokStatusu = (z: PelneZamowienie): Blok => ({
  typ: "przycisk",
  tekst: "Zobacz zamówienie",
  href: adresZamowienia(z),
});

const blokRegulaminu = (): Blok[] =>
  regulaminUrl() ? [{ typ: "uwaga", tresc: `Regulamin: ${regulaminUrl()}` }] : [];

/** Potwierdzenie dla klienta i powiadomienie dla właściciela. */
export async function powiadomONowym(z: PelneZamowienie) {
  const numer = numerZamowienia(z.id);
  const przelew = daneDoPrzelewu(z.id);

  await Promise.all([
    wyslijDoKlienta({
      do: z.email,
      ...(await mailDoKlienta("zamowienie", { imie: z.imie, numer }, [
        blokPozycji(z),
        z.rodzaj === "PRZELEW"
          ? {
              typ: "dane",
              tytul: "Dane do przelewu",
              pary: [
                ["Odbiorca", przelew.odbiorca],
                ["Numer konta", przelew.konto],
                ["Kwota", zlGr(z.bruttoGr)],
                ["Tytuł", przelew.tytul],
              ],
            }
          : { typ: "tekst", tresc: "Płatność online dokończysz na stronie zamówienia." },
        blokStatusu(z),
        ...blokRegulaminu(),
      ])),
    }),
    wyslijDoMnie({
      temat: `Nowe zamówienie ${numer}: ${z.imie}`,
      odpowiedzDo: z.email,
      tresc: [
        `Płatność: ${z.rodzaj === "PRZELEW" ? "przelew" : "online"}`,
        `Imię: ${z.imie}`,
        `E-mail: ${z.email}`,
        ...daneFaktury(z),
        "",
        ...listaPozycji(z),
        "",
        z.wiadomosc || "(bez wiadomości)",
        "",
        `Panel: ${adresStrony()}/panel/zamowienia/${z.id}`,
      ].join("\n"),
    }),
  ]);
}

/** Większe pliki klient pobiera z odnośnika; skrzynki odrzucają ciężkie wiadomości. */
const MAKS_ZALACZNIKI = 15_000_000;

/**
 * Klient może dostać treści cyfrowe, gdy zamówienie jest opłacone, nieanulowane,
 * a on zgodził się na ich dostarczenie od razu.
 */
const moznaDostarczyc = (z: PelneZamowienie) => Boolean(z.oplaconeO && z.cyfroweO) && z.status !== "ANULOWANE";

/** Czy z linku tego zamówienia otwiera się pełna wersja kart. */
export const maKarty = (z: PelneZamowienie) => moznaDostarczyc(z) && z.pozycje.some((p) => p.slug === SLUG_KART);

/** Czy to zamówienie daje dostęp do planera. Klient loguje się adresem z zamówienia. */
export const maPlaner = (z: PelneZamowienie) => moznaDostarczyc(z) && z.pozycje.some((p) => p.slug === SLUG_PLANERA);

export async function plikiZamowienia(z: PelneZamowienie): Promise<OpisPliku[]> {
  if (!moznaDostarczyc(z)) return [];
  return plikiProduktow(z.pozycje.map((p) => p.slug));
}

/**
 * Wysyła kupione e-booki oraz dostęp do kart i planera. Automat robi to raz: pole `wyslaneO` zajmuje wysyłkę,
 * więc webhook i strona zamówienia nie wyślą pliku podwójnie, a po błędzie poczty
 * pole wraca do pustego i Stripe spróbuje ponownie. `recznie` wysyła zawsze.
 */
export async function wyslijEbooki(
  id: number,
  recznie = false,
): Promise<"wyslane" | "wczesniej" | "brak" | "blad"> {
  const z = await prisma.zamowienie.findUnique({ where: { id }, include: { pozycje: true } });
  const pliki = z ? await plikiZamowienia(z) : [];
  const karty = z !== null && maKarty(z);
  const planer = z !== null && maPlaner(z);
  if (!z || (pliki.length === 0 && !karty && !planer)) return "brak";
  const dostarczane = new Set([...pliki.map((p) => p.slug), ...(karty ? [SLUG_KART] : []), ...(planer ? [SLUG_PLANERA] : [])]);
  const wszystko = z.pozycje.every((p) => dostarczane.has(p.slug));

  if (!recznie) {
    const { count } = await prisma.zamowienie.updateMany({
      where: { id, wyslaneO: null },
      data: { wyslaneO: new Date() },
    });
    if (count === 0) return "wczesniej";
  }

  let wyslane = false;
  try {
    const lekkie = pliki.reduce((s, p) => s + p.rozmiar, 0) <= MAKS_ZALACZNIKI;
    const nazwy = z.pozycje.filter((p) => dostarczane.has(p.slug)).map((p) => p.nazwa);
    const tresci = [pliki.length > 0 && "e-book", karty && "dostęp do kart"].filter((t) => t !== false);
    wyslane = await wyslijDoKlienta({
      do: z.email,
      ...(await mailDoKlienta(
        pliki.length ? "ebook" : planer ? "planer-dostep" : "karty-dostep",
        { imie: z.imie, numer: numerZamowienia(id), ebook: nazwy.join(", ") },
        [
          ...(karty ? blokiDostepu(`${adresZamowienia(z)}/karty`) : []),
          ...(planer ? blokiPlanera(await linkDoPlanera(z.email), adresStrony()) : []),
          ...(pliki.length
            ? [
                {
                  typ: "tekst" as const,
                  tresc: lekkie ? "E-book jest w załączniku. Możesz go też pobrać tutaj:" : "E-book pobierzesz tutaj:",
                },
              ]
            : []),
          ...pliki.map(
            (p): Blok => ({
              typ: "przycisk",
              tekst: `Pobierz: ${z.pozycje.find((x) => x.slug === p.slug)?.nazwa ?? "e-book"}`,
              href: `${adresZamowienia(z)}/plik/${p.slug}`,
            }),
          ),
          ...(!wszystko ? [{ typ: "tekst" as const, tresc: "W sprawie pozostałych pozycji odezwę się osobno." }] : []),
          blokPozycji(z),
          ...(tresci.length ? [{ typ: "uwaga" as const, tresc: zgodaEbook(chwila(z.cyfroweO!), wyliczenie(tresci)) }] : []),
          ...(planer ? [{ typ: "uwaga" as const, tresc: zgodaPlaner(chwila(z.cyfroweO!)) }] : []),
          ...blokRegulaminu(),
        ],
      )),
      zalaczniki: lekkie
        ? await Promise.all(pliki.map(async (p) => ({ nazwa: p.nazwa, tresc: await trescPliku(p) })))
        : undefined,
    });
  } catch (e) {
    console.error(`E-booki z zamówienia ${id} nie zostały wysłane.`, e);
  }
  if (!wyslane) {
    if (!recznie) await prisma.zamowienie.update({ where: { id }, data: { wyslaneO: null } });
    return "blad";
  }

  if (recznie) await prisma.zamowienie.update({ where: { id }, data: { wyslaneO: new Date() } });
  // Gdy w zamówieniu są tylko treści cyfrowe, nic więcej nie trzeba robić.
  if (wszystko) {
    await prisma.zamowienie.updateMany({
      where: { id, status: "OPLACONE" },
      data: { status: "ZREALIZOWANE", zrealizowaneO: new Date() },
    });
  }
  return "wyslane";
}

/**
 * Oznacza zamówienie jako opłacone i wysyła e-booki. Bezpieczne przy wielokrotnym
 * wywołaniu: Stripe ponawia powiadomienia, a strona zamówienia sprawdza płatność
 * sama. Wpłata po anulowaniu też jest zapisywana, żeby pieniądze nigdy nie
 * zniknęły z oczu. Zwraca false, gdy e-book nie wyszedł i warto ponowić.
 */
export async function oznaczOplacone(id: number, platnosc?: string): Promise<boolean> {
  const wynik = await prisma.zamowienie.updateMany({
    where: { id, oplaconeO: null },
    data: { oplaconeO: new Date(), ...(platnosc ? { stripePlatnosc: platnosc } : {}) },
  });
  await prisma.zamowienie.updateMany({
    where: { id, oplaconeO: { not: null }, status: { in: ["NOWE", "OCZEKUJE", ...(wynik.count ? (["ANULOWANE"] as const) : [])] } },
    data: { status: "OPLACONE" },
  });

  const wysylka = await wyslijEbooki(id);
  if (wynik.count !== 1) return wysylka !== "blad";

  const z = await prisma.zamowienie.findUnique({ where: { id }, include: { pozycje: true } });
  if (!z) return true;
  const numer = numerZamowienia(id);
  await Promise.all([
    wysylka === "brak" &&
      wyslijDoKlienta({
        do: z.email,
        ...(await mailDoKlienta("platnosc", { imie: z.imie, numer }, [blokPozycji(z), blokStatusu(z)])),
      }),
    wyslijDoMnie({
      temat: `Opłacone zamówienie ${numer}: ${z.imie}`,
      odpowiedzDo: z.email,
      tresc: [
        `Zamówienie ${numer} jest opłacone.`,
        {
          wyslane: z.status === "ZREALIZOWANE" ? "Zakup wysłany automatycznie." : "Część zamówienia wysłana automatycznie, reszta do realizacji.",
          wczesniej: "Zakup wysłany automatycznie.",
          brak: "Do realizacji: automat nic nie wysłał.",
          blad: "UWAGA: mail z zakupem nie wyszedł. Wyślij go z panelu.",
        }[wysylka],
        "",
        ...listaPozycji(z),
        "",
        `Klient: ${z.imie}, ${z.email}`,
        ...daneFaktury(z),
        `Panel: ${adresStrony()}/panel/zamowienia/${z.id}`,
      ].join("\n"),
    }),
  ]);
  return wysylka !== "blad";
}

const idPlatnosci = (p: string | { id: string } | null) => (typeof p === "string" ? p : p?.id);

/**
 * Adres płatności Stripe dla zamówienia. Otwarta sesja jest używana ponownie,
 * żeby klient nie mógł zapłacić dwa razy w dwóch kartach.
 */
export async function adresPlatnosci(z: PelneZamowienie): Promise<string> {
  const powrot = adresZamowienia(z);
  if (z.rodzaj !== "ONLINE" || z.status !== "OCZEKUJE") return powrot;

  if (z.stripeSesja) {
    const sesja = await stripe().checkout.sessions.retrieve(z.stripeSesja);
    if (sesja.status === "open" && sesja.url) return sesja.url;
    // „complete” bez wpłaty to płatność w toku; nie zaczynamy drugiej.
    if (sesja.status === "complete") return powrot;
  }

  const sesja = await stripe().checkout.sessions.create({
    mode: "payment",
    locale: "pl",
    customer_email: z.email,
    line_items: z.pozycje.map((p) => ({
      quantity: 1,
      price_data: {
        currency: "pln",
        unit_amount: p.bruttoGr,
        product_data: { name: p.nazwa },
      },
    })),
    // Własny klucz i brak client_reference_id: jeśli to samo konto Stripe
    // obsługuje inny sklep, tamten webhook pominie tę płatność.
    metadata: { ldZamowienie: z.token },
    success_url: powrot,
    cancel_url: powrot,
  });
  await prisma.zamowienie.update({ where: { id: z.id }, data: { stripeSesja: sesja.id } });
  if (!sesja.url) throw new Error("Stripe nie zwrócił adresu płatności.");
  return sesja.url;
}

/** Sprawdza w Stripe, czy wpłata doszła, gdyby webhook się spóźnił. */
export async function sprawdzPlatnosc(z: PelneZamowienie): Promise<boolean> {
  if (z.rodzaj !== "ONLINE" || z.status !== "OCZEKUJE" || !z.stripeSesja) return false;
  try {
    const sesja = await stripe().checkout.sessions.retrieve(z.stripeSesja);
    if (sesja.payment_status !== "paid") return false;
    await oznaczOplacone(z.id, idPlatnosci(sesja.payment_intent));
    return true;
  } catch (e) {
    console.error(`Stripe: nie udało się sprawdzić zamówienia ${z.id}.`, e);
    return false;
  }
}

/** Zamyka otwartą płatność, żeby nie dało się opłacić anulowanego zamówienia. */
export async function zamknijPlatnosc(stripeSesja: string) {
  try {
    await stripe().checkout.sessions.expire(stripeSesja);
  } catch {
    // Sesja mogła już wygasnąć albo zostać opłacona; wpłatę zapisze webhook.
  }
}
