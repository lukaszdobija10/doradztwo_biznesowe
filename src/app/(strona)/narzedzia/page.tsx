import type { Metadata } from "next";
import { Naglowek, Pas, Sekcja, Wezwanie, przycisk } from "@/components/ui";
import { SLUG_KART } from "@/lib/karty";
import { CRM_URL, TIP4ME_URL } from "@/lib/site";

const opis =
  "CRM dla mikroprzedsiębiorców, TIP4ME do napiwków online, karty do coachingu i planer. Rozwijam je obok doradztwa.";

export const metadata: Metadata = { title: "Narzędzia: CRM, TIP4ME, karty do coachingu i planer", description: opis };

const funkcjeCrm = [
  {
    tytul: "Baza klientów",
    opis: "Firmy i osoby prywatne, dane kontaktowe, NIP, osoby decyzyjne. Do każdego klienta historia rozmów, telefonów i spotkań, zapisana wtedy, gdy się wydarzyła.",
  },
  {
    tytul: "Pipeline sprzedaży",
    opis: "Tablica z etapami, przez które przechodzą Twoje szanse. Widzisz wartość całego lejka i ile z niej realnie możesz się spodziewać.",
  },
  {
    tytul: "Zadania",
    opis: "Terminy, priorytety, przypisanie do osoby. Każde zadanie da się powiązać z klientem i szansą, więc zawsze wiadomo, po co się je robi.",
  },
  {
    tytul: "Zgłoszenia",
    opis: "Sprawy od klientów z własną numeracją i statusem. Osobno to, co widzi klient, i notatki wewnętrzne dla zespołu.",
  },
  {
    tytul: "Notatki",
    opis: "Foldery, formatowanie, listy do odhaczania. Notatkę podpinasz do klienta albo zadania i widać ją z obu stron.",
  },
  {
    tytul: "Cele",
    opis: "Przychód, liczba klientów, wykonane zadania. Wynik liczy się sam z danych w systemie, wpisujesz go ręcznie albo odhaczasz kroki.",
  },
];

const krokiTip4me = [
  { tytul: "Skanuje", opis: "Gość skanuje kod QR przy stoliku." },
  { tytul: "Wybiera", opis: "Wskazuje osobę i kwotę napiwku." },
  { tytul: "Płaci", opis: "Płaci telefonem." },
  { tytul: "Ocenia", opis: "Zostawia opinię o obsłudze." },
];

const trybyKart = [
  { tytul: "Praca własna", opis: "Odpowiadasz sobie, najlepiej pisemnie. Nikt inny nie bierze udziału." },
  { tytul: "Sesja 1:1", opis: "Prowadzisz rozmowę i notujesz, druga osoba odpowiada." },
  { tytul: "Grupa", opis: "Telefon krąży, karty wskazują osobę, reszta słucha i może dopytać." },
];

const czesciPlanera = [
  { tytul: "Kierunek", opis: "Misja roku i priorytety kwartału są widoczne przy każdym dniu i tygodniu." },
  { tytul: "Codzienność", opis: "Najważniejszy rezultat dnia, zadania, plan godzinowy i nawyki." },
  { tytul: "Wnioski", opis: "Podsumowania tygodnia, miesiąca, kwartału i roku zbierają się w jednym miejscu." },
];

export default function Narzedzia() {
  return (
    <>
      <Pas tytul="Narzędzia, które porządkują codzienną pracę" opis={opis} />

      <Sekcja id="crm">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <Naglowek>CRM dla mikroprzedsiębiorców</Naglowek>
          <a href={CRM_URL} className={przycisk.obrys}>
            Sprawdź CRM
          </a>
        </div>
        <p className="max-w-[720px] text-lg">
          Sześć rzeczy, które robisz codziennie, w jednym miejscu i połączone ze sobą.
        </p>
        <ul className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {funkcjeCrm.map((f) => (
            <li key={f.tytul} className="flex flex-col gap-3 rounded-lg border border-line p-6">
              <h3 className="text-xl font-bold">{f.tytul}</h3>
              <p className="text-muted">{f.opis}</p>
            </li>
          ))}
        </ul>
      </Sekcja>

      <Sekcja id="tip4me" tlo="panel">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <Naglowek>TIP4ME: napiwki online</Naglowek>
          <a href={TIP4ME_URL} className={przycisk.obrys}>
            Sprawdź TIP4ME
          </a>
        </div>
        <p className="max-w-[720px] text-lg">
          Bezgotówkowy napiwek i ocena jakości obsługi w jednym, bez instalowania czegokolwiek.
          Moje autorskie narzędzie, które wspiera pracowników i właścicieli miejsc usługowych.
        </p>
        <ol className="grid gap-6 sm:grid-cols-2 xl:grid-cols-4">
          {krokiTip4me.map((k, i) => (
            <li
              key={k.tytul}
              className="flex flex-col gap-3 rounded-lg border border-line bg-white p-6"
            >
              <span aria-hidden className="text-[40px] font-bold leading-[1.2]">
                0{i + 1}
              </span>
              <h3 className="text-2xl font-bold">{k.tytul}</h3>
              <p className="text-muted">{k.opis}</p>
            </li>
          ))}
        </ol>
      </Sekcja>

      <Sekcja id="karty">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <Naglowek>Karty do coachingu i autocoachingu</Naglowek>
          {/* Zwykły odnośnik: karty to osobny dokument, poza układem strony. */}
          <div className="flex flex-wrap gap-3">
            <a href="/gra2027" className={przycisk.obrys}>
              Wypróbuj bezpłatnie
            </a>
            <a href={`/sklep/${SLUG_KART}`} className={przycisk.limonka}>
              Zobacz pełną wersję
            </a>
          </div>
        </div>
        <p className="max-w-[720px] text-lg">
          „Za nami, przed nami” to 60 pytań w 6 kategoriach. Na końcu zapisujesz plan z następnym
          krokiem. Próbka z 10 pytaniami jest bezpłatna, a odpowiedzi zostają w Twojej
          przeglądarce. W pełnej wersji podsumowanie pobierzesz w PDF albo wyślesz sobie e-mailem.
        </p>
        <ul className="grid gap-6 md:grid-cols-3">
          {trybyKart.map((t) => (
            <li key={t.tytul} className="flex flex-col gap-3 rounded-lg border border-line p-6">
              <h3 className="text-xl font-bold">{t.tytul}</h3>
              <p className="text-muted">{t.opis}</p>
            </li>
          ))}
        </ul>
      </Sekcja>

      <Sekcja id="planer" tlo="panel">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <Naglowek>Planer: od misji roku do planu dnia</Naglowek>
          {/* Zwykły odnośnik: planer to osobny dokument, poza układem strony. */}
          <a href="/planer" className={przycisk.obrys}>
            Otwórz demo
          </a>
        </div>
        <p className="max-w-[720px] text-lg">
          Zapisujesz, dokąd zmierzasz, a planer pilnuje, żeby było to widać w kalendarzu. Demo działa bez
          logowania, na przykładowych danych.
        </p>
        <ul className="grid gap-6 md:grid-cols-3">
          {czesciPlanera.map((c) => (
            <li key={c.tytul} className="flex flex-col gap-3 rounded-lg border border-line bg-white p-6">
              <h3 className="text-xl font-bold">{c.tytul}</h3>
              <p className="text-muted">{c.opis}</p>
            </li>
          ))}
        </ul>
      </Sekcja>

      <Wezwanie tytul="Chcesz zobaczyć, jak to działa?" przyciskTekst="Umów rozmowę" href="/kontakt" />
    </>
  );
}
