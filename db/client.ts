import { mkdirSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
import { drizzle, type PgliteDatabase } from "drizzle-orm/pglite";
import * as schema from "./schema";

// PGlite is PostgreSQL compiled to WebAssembly, running inside this app.
// Its data files live in data/pgdata (created by the migrate script and
// excluded from the submitted ZIP, because migrate + seed recreate them).
const DATA_DIR = "data/pgdata";

type Db = PgliteDatabase<typeof schema>;

// Next.js can reload server modules during development. Keeping the single
// database handle on globalThis prevents opening the same PGlite folder
// twice, which would fail because only one process may open it at a time.
const globalForDb = globalThis as unknown as { campusLibraryDb?: Db };

export function getDb(): Db {
  if (!globalForDb.campusLibraryDb) {
    // PGlite creates the pgdata folder itself but not its parent, so on a
    // fresh copy of the project (no data/ folder yet) it fails with
    // ENOENT. Creating the parent folder first fixes the first run.
    mkdirSync("data", { recursive: true });
    const client = new PGlite(DATA_DIR);
    globalForDb.campusLibraryDb = drizzle(client, { schema });
  }
  return globalForDb.campusLibraryDb;
}
