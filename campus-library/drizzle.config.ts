import { defineConfig } from "drizzle-kit";

// Only used by `npm run db:generate` to turn db/schema.ts into a
// generated SQL migration inside the drizzle/ folder.
export default defineConfig({
  dialect: "postgresql",
  schema: "./db/schema.ts",
  out: "./drizzle",
});
