import "server-only";

import { PrismaMariaDb } from "@prisma/adapter-mariadb";

import { PrismaClient } from "@/generated/prisma/client";

import { gotowaBaza, polaczenie } from "./baza";

export { maBaze } from "./baza";

function utworzKlienta() {
  return new PrismaClient({
    adapter: new PrismaMariaDb({ ...polaczenie(), connectionLimit: 5 }),
    log: process.env.NODE_ENV === "development" ? ["warn", "error"] : ["error"],
  }).$extends({
    query: {
      // Tabele zakładają się same przed pierwszym zapytaniem (src/lib/baza.ts).
      async $allOperations({ args, query }) {
        await gotowaBaza();
        return query(args);
      },
    },
  });
}

// Next.js przeładowuje moduły przy każdej zmianie pliku w trybie deweloperskim.
// Bez tego cache'u każde przeładowanie tworzyłoby nową pulę połączeń.
const g = globalThis as unknown as {
  ldPrisma?: ReturnType<typeof utworzKlienta>;
};

export const prisma = (g.ldPrisma ??= utworzKlienta());
