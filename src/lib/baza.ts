import "server-only";

import { readdir, readFile } from "node:fs/promises";
import path from "node:path";

import { createConnection } from "mariadb";

/**
 * Połączenie z MySQL i zakładanie tabel.
 *
 * Na Hostingerze nie ma wygodnej konsoli do migracji, więc aplikacja wykonuje
 * brakujące pliki z prisma/migrations sama, przed pierwszym zapytaniem. Blokada
 * GET_LOCK pilnuje, żeby dwa procesy nie robiły tego jednocześnie.
 */
export const maBaze = () => Boolean(process.env.DATABASE_URL);

export function polaczenie() {
  // Podczas budowania Next.js wczytuje moduły panelu, ale nie pyta bazy.
  const url = new URL(process.env.DATABASE_URL || "mysql://brak@127.0.0.1/brak");
  return {
    host: url.hostname,
    port: Number(url.port || 3306),
    user: decodeURIComponent(url.username),
    password: decodeURIComponent(url.password),
    database: decodeURIComponent(url.pathname.slice(1)),
    timezone: "Z",
    allowPublicKeyRetrieval: ["127.0.0.1", "localhost"].includes(url.hostname),
  };
}

const g = globalThis as unknown as { ldBaza?: Promise<void> };

export function gotowaBaza(): Promise<void> {
  // Po nieudanej próbie następne zapytanie spróbuje od nowa.
  return (g.ldBaza ??= migruj().catch((e) => {
    g.ldBaza = undefined;
    throw e;
  }));
}

async function migruj() {
  if (!maBaze()) throw new Error("Brak DATABASE_URL: baza danych nie jest skonfigurowana.");

  const katalog = path.join(process.cwd(), "prisma", "migrations");
  const nazwy = (await readdir(katalog, { withFileTypes: true }))
    .filter((w) => w.isDirectory())
    .map((w) => w.name)
    .sort();

  const baza = await createConnection({ ...polaczenie(), multipleStatements: true });
  try {
    const [{ zdobyta }] = await baza.query("SELECT GET_LOCK('ld_migracje', 30) AS zdobyta");
    if (Number(zdobyta) !== 1) throw new Error("Migracje bazy trwają w innym procesie.");

    await baza.query(
      "CREATE TABLE IF NOT EXISTS `_migracje` (`nazwa` VARCHAR(191) PRIMARY KEY, `wykonana` DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP) DEFAULT CHARACTER SET utf8mb4",
    );
    const wykonane = new Set(
      (await baza.query("SELECT nazwa FROM `_migracje`")).map((w: { nazwa: string }) => w.nazwa),
    );
    for (const nazwa of nazwy) {
      if (wykonane.has(nazwa)) continue;
      await baza.query(await readFile(path.join(katalog, nazwa, "migration.sql"), "utf8"));
      await baza.query("INSERT INTO `_migracje` (nazwa) VALUES (?)", [nazwa]);
      console.info(`Baza: wykonano migrację ${nazwa}.`);
    }
  } finally {
    // Zamknięcie połączenia zwalnia też blokadę.
    await baza.end();
  }
}
