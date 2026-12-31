import ContactForm from "@/components/ContactForm";
import { KONTENER, Kreska } from "@/components/ui";
import { kontakt } from "@/lib/site";

export default function Kontakt({
  naglowek: Tag = "h2",
  tytul = "Poznajmy się",
  temat,
}: {
  naglowek?: "h1" | "h2";
  tytul?: string;
  temat?: { slug: string; nazwa: string };
}) {
  return (
    <section id="kontakt" className="bg-ink text-white">
      <div className={`${KONTENER} grid gap-x-20 gap-y-14 py-16 md:py-[104px] lg:grid-cols-2`}>
        <div className="flex flex-col items-start gap-6">
          <Kreska />
          <Tag className="text-[clamp(36px,4.2vw,56px)] font-bold leading-[1.15]">{tytul}</Tag>
          <p className="text-lg">
            Porozmawiamy o Twoich problemach i potrzebach biznesowych oraz wybierzemy
            narzędzia, których potrzebujesz.
          </p>
          <div className="flex flex-col items-start">
            <a
              href={kontakt.telefonHref}
              className="inline-flex min-h-12 items-center text-2xl font-bold underline hover:text-lime"
            >
              {kontakt.telefon}
            </a>
            <a
              href={`mailto:${kontakt.email}`}
              className="inline-flex min-h-12 items-center text-lg underline hover:text-lime"
            >
              {kontakt.email}
            </a>
          </div>
        </div>
        <ContactForm temat={temat} />
      </div>
    </section>
  );
}
