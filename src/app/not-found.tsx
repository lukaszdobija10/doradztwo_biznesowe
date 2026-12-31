import Link from "next/link";
import { Kreska, przycisk } from "@/components/ui";

export const metadata = { title: "Nie ma takiej strony" };

export default function NotFound() {
  return (
    <main className="flex min-h-screen flex-col items-center justify-center gap-8 bg-ink px-6 text-center text-white">
      <Kreska />
      <h1 className="text-[clamp(36px,4.2vw,56px)] font-bold leading-[1.15]">
        Nie ma takiej strony.
      </h1>
      <Link href="/" className={przycisk.limonka}>
        Wróć na start
      </Link>
    </main>
  );
}
