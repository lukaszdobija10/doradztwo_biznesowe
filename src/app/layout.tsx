import type { Metadata } from "next";
// Roboto z paczki, nie z next/font/google: budowanie nie zależy od serwerów Google.
import "@fontsource-variable/roboto";
import { ADRES, INDEKSOWANA } from "@/lib/site";
import "./globals.css";

export const metadata: Metadata = {
  metadataBase: new URL(ADRES),
  robots: INDEKSOWANA ? undefined : { index: false, follow: false },
  title: {
    default:
      "Usługi Konsultingowe i Szkolenia z Zarządzania | doradztwo biznesowe, konsulting biznesowy, e-commerce, sprzedaż i zarządzanie",
    template:
      "%s | doradztwo biznesowe, konsulting biznesowy, e-commerce, sprzedaż i zarządzanie",
  },
  description:
    "Pomagam właścicielom firm i menedżerom uporządkować proces sprzedaży, kanał e-commerce i sposób pracy zespołu, tak, żeby wynik był powtarzalny.",
};

// Nagłówek i stopka strony wizytówkowej siedzą w layoucie grupy (strona).
// Panel ma własną nawigację i nie dziedziczy tamtej — stąd podział na grupy
// zamiast jednego wspólnego layoutu.
export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pl" data-scroll-behavior="smooth">
      <body className="font-sans">{children}</body>
    </html>
  );
}
