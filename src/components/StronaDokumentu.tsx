import { notFound } from "next/navigation";
import { connection } from "next/server";
import type { ReactNode } from "react";
import { KONTENER, Pas } from "@/components/ui";
import { dokumentyGotowe, type Dokument } from "@/lib/dokumenty";
import { pobierzUzytkownika } from "@/lib/sesja";

/** Zamienia **pogrubienie**, [odnośnik](adres) i [uzupełnij: …] na elementy. */
function Tekst({ children }: { children: string }) {
  return children
    .split(/(\*\*[^*]+\*\*|\[[^\]]+\]\([^)]+\)|\[uzupełnij: [^\]]+\])/)
    .map((czesc, i): ReactNode => {
      if (czesc.startsWith("**")) return <strong key={i}>{czesc.slice(2, -2)}</strong>;
      const link = czesc.match(/^\[(.+)\]\((.+)\)$/);
      if (link)
        return (
          <a key={i} href={link[2]} className="underline">
            {link[1]}
          </a>
        );
      if (czesc.startsWith("[uzupełnij"))
        return (
          <mark key={i} className="bg-amber-200 px-1">
            {czesc}
          </mark>
        );
      return czesc;
    });
}

/** Niegotowy dokument widzi tylko właściciel zalogowany do panelu. */
export default async function StronaDokumentu({ dokument }: { dokument: Dokument }) {
  if (!dokumentyGotowe) {
    await connection();
    if (process.env.NODE_ENV === "production" && !(await pobierzUzytkownika())) notFound();
  }

  return (
    <>
      <Pas tytul={dokument.tytul} opis={dokument.opis} />
      <div className={`${KONTENER} py-14 md:py-20`}>
        <div className="flex max-w-[800px] flex-col gap-12">
          {!dokumentyGotowe && (
            <p className="rounded-lg border border-amber-300 bg-amber-50 p-4 text-amber-950">
              Projekt. Widzisz go tylko Ty, po zalogowaniu do panelu. Żółte miejsca trzeba uzupełnić.
            </p>
          )}
          {dokument.sekcje.map((s) => (
            <section key={s.tytul} className="flex flex-col gap-4">
              <h2 className="text-2xl font-bold">{s.tytul}</h2>
              {s.wstep && (
                <p>
                  <Tekst>{s.wstep}</Tekst>
                </p>
              )}
              {s.punkty && (
                <ol className="flex list-decimal flex-col gap-3 pl-6">
                  {s.punkty.map((p) => (
                    <li key={p} className="pl-1">
                      <Tekst>{p}</Tekst>
                    </li>
                  ))}
                </ol>
              )}
              {s.lista && (
                <ul className="flex list-disc flex-col gap-2 pl-6">
                  {s.lista.map((p) => (
                    <li key={p} className="pl-1">
                      <Tekst>{p}</Tekst>
                    </li>
                  ))}
                </ul>
              )}
              {s.tabela && (
                <div className="overflow-x-auto" tabIndex={0} role="region" aria-label={s.tytul}>
                  <table className="w-full min-w-[720px] text-left text-sm">
                    <thead className="bg-ink text-white">
                      <tr>
                        {s.tabela.naglowki.map((n) => (
                          <th key={n} scope="col" className="p-3 font-bold">
                            {n}
                          </th>
                        ))}
                      </tr>
                    </thead>
                    <tbody>
                      {s.tabela.wiersze.map((w) => (
                        <tr key={w[0]} className="border-b border-line align-top">
                          {w.map((k, i) => (
                            <td key={i} className={`p-3 ${i === 0 ? "font-bold" : ""}`}>
                              {k}
                            </td>
                          ))}
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}
              {s.dalej?.map((p) => (
                <p key={p}>
                  <Tekst>{p}</Tekst>
                </p>
              ))}
            </section>
          ))}
        </div>
      </div>
    </>
  );
}
