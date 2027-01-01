import type { Metadata } from "next";
import Link from "next/link";

import Nav from "@/components/panel/Nav";
import { signOut } from "@/lib/auth";
import { wymagajUzytkownika } from "@/lib/sesja";
import { doObslugi } from "@/server/dane";

export const metadata: Metadata = {
  // `absolute` zamiast `default`: panel nie dokleja do tytułu ogona
  // z pozycjonowania strony wizytówkowej.
  title: { absolute: "Panel", template: "%s · Panel" },
  robots: { index: false, follow: false },
};

export default async function PanelLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  // Sprawdzenie jest tutaj, a mimo to powtarza się na każdej stronie i w każdej
  // akcji zapisu: layout nie chroni Server Actions ani nawigacji po panelu.
  await wymagajUzytkownika();
  const nowe = await doObslugi();

  return (
    <div className="min-h-screen bg-[#f6f6f4] lg:flex">
      <header className="bg-ink text-white lg:sticky lg:top-0 lg:flex lg:h-screen lg:w-60 lg:shrink-0 lg:flex-col lg:overflow-y-auto">
        <div className="flex items-center justify-between gap-4 px-4 py-4 lg:px-7 lg:py-8">
          <Link href="/panel" className="font-bold">
            Łukasz Dobija
          </Link>
          <div className="lg:hidden">
            <Wyloguj />
          </div>
        </div>
        <div className="px-4 pb-3 lg:flex-1">
          <Nav nowe={nowe} />
        </div>
        <div className="hidden items-center justify-between px-7 py-6 lg:flex">
          <Link href="/" className="text-sm text-white/75 hover:text-lime">
            Strona
          </Link>
          <Wyloguj />
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1100px] min-w-0 flex-1 px-4 py-8 sm:px-8 lg:py-10">
        {children}
      </main>
    </div>
  );
}

function Wyloguj() {
  return (
    <form
      action={async () => {
        "use server";
        await signOut({ redirectTo: "/" });
      }}
    >
      <button type="submit" className="min-h-11 cursor-pointer text-sm text-white/75 hover:text-lime">
        Wyloguj
      </button>
    </form>
  );
}
