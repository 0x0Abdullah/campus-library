// Applies the generated migration in drizzle/ to the local PGlite
// database. Run this before seeding:  npm run db:migrate
import { migrate } from "drizzle-orm/pglite/migrator";
import { getDb } from "../db/client";

async function main() {
  const db = getDb();
  await migrate(db, { migrationsFolder: "./drizzle" });
  console.log("Migration applied: the books table is ready in data/pgdata.");
}

// PGlite keeps the Node process alive while its database is open, so a
// short script like this one must exit explicitly when it is done.
main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("Migration failed:", error);
    process.exit(1);
  });
