import Image from "next/image";
import Link from "next/link";
import { KONTENER } from "@/components/ui";
import { dokumentyGotowe } from "@/lib/dokumenty";
import { PANEL_URL, kontakt } from "@/lib/site";

const kolumny = [
  {
    tytul: "Oferta",
    linki: [
      ["Konsultacja biznesowa", "/sklep/konsultacja-biznesowa"],
      ["Szkolenie: sprzedaż", "/sklep/szkolenie-sprzedaz"],
      ["Wszystkie produkty", "/sklep"],
    ],
  },
  {
    tytul: "Narzędzia",
    linki: [
      ["CRM", "/narzedzia#crm"],
      ["TIP4ME", "/narzedzia#tip4me"],
      ["Karty do coachingu", "/narzedzia#karty"],
      ["Planer", "/narzedzia#planer"],
    ],
  },
  {
    tytul: "Informacje",
    linki: [
      ["O mnie", "/o-mnie"],
      ["Kontakt", "/kontakt"],
      ...(dokumentyGotowe
        ? [
            ["Regulamin", "/regulamin"],
            ["Polityka prywatności", "/polityka-prywatnosci"],
          ]
        : []),
    ],
  },
];

const LINK = "inline-flex min-h-11 items-center hover:text-lime";

export default function Footer() {
  return (
    <footer className="border-t-[6px] border-lime bg-black text-white">
      <div className={`${KONTENER} grid gap-10 py-16 sm:grid-cols-2 lg:grid-cols-4`}>
        <div className="flex flex-col items-start gap-2">
          <Image
            src="/img/logo-ld-biale.png"
            alt="ŁD Łukasz Dobija, doradztwo biznesowe"
            width={1202}
            height={338}
            sizes="220px"
            className="mb-3 h-auto w-[220px]"
          />
          <a href={kontakt.telefonHref} className={`${LINK} underline`}>
            {kontakt.telefon}
          </a>
          <a href={`mailto:${kontakt.email}`} className={`${LINK} underline`}>
            {kontakt.email}
          </a>
          <span className="text-sm text-sage">NIP: {kontakt.nip}</span>
        </div>

        {kolumny.map((k) => (
          <div key={k.tytul} className="flex flex-col items-start gap-1">
            <h2 className="mb-2 font-bold text-lime">{k.tytul}</h2>
            {k.linki.map(([tekst, href]) => (
              <Link key={href} href={href} className={LINK}>
                {tekst}
              </Link>
            ))}
            {/* Wejście do prywatnego panelu; wpuszcza tylko właściciela. */}
            {k.tytul === "Informacje" && (
              <Link href={`${PANEL_URL}/panel`} prefetch={false} className={`${LINK} text-sm text-sage`}>
                Panel
              </Link>
            )}
          </div>
        ))}
      </div>
    </footer>
  );
}
