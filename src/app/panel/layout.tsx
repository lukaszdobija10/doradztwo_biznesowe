import type { Metadata } from "next";
import Link from "next/link";

import Nav from "@/components/panel/Nav";
import { signOut } from "@/lib/auth";
import { wymagajUzytkownika } from "@/lib/sesja";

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

  return (
    <div className="min-h-screen bg-[#f6f6f4]">
      <header className="bg-ink text-white">
        <div className="mx-auto flex max-w-[1100px] flex-wrap items-center gap-x-8 gap-y-2 px-4 py-3 sm:px-8">
          <Link href="/" className="flex min-h-11 items-center font-bold hover:text-lime">
            Łukasz Dobija
          </Link>
          <div className="order-last w-full sm:order-none sm:w-auto">
            <Nav />
          </div>
          <div className="ml-auto flex items-center gap-6">
            <Link href="/" className="flex min-h-11 items-center text-sm text-white/75 hover:text-lime">
              Strona
            </Link>
            <Wyloguj />
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-[1100px] px-4 py-8 sm:px-8 lg:py-10">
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
