import { sql } from "drizzle-orm";
import { check, pgTable, serial, text, timestamp } from "drizzle-orm/pg-core";

// A library copy is either on the shelf or out with a reader. The same
// list is used by the form, the Server Action validation, the filter
// chips, and the CHECK constraint below, so the rule holds everywhere.
export const BOOK_STATUSES = ["available", "issued"] as const;
export type BookStatus = (typeof BOOK_STATUSES)[number];

// Shelf categories offered in the add-book form. The Server Action only
// accepts one of these values, which keeps the catalog tidy.
export const BOOK_CATEGORIES = [
  "Computer Science",
  "Mathematics",
  "Engineering",
  "Business",
  "Science",
  "Literature",
] as const;
export type BookCategory = (typeof BOOK_CATEGORIES)[number];

// One table is enough for this mini library: every row is one book in the
// catalog. `isbn` identifies the edition, `shelf_location` says where the
// copy lives, and `status` says whether it can be issued right now.
// Members, fines and issue history would need more tables, so they are
// deliberately out of scope for this one-table lab.
export const books = pgTable(
  "books",
  {
    id: serial("id").primaryKey(),
    title: text("title").notNull(),
    author: text("author").notNull(),
    category: text("category").notNull(),
    isbn: text("isbn").notNull().unique(),
    status: text("status").notNull(),
    shelfLocation: text("shelf_location").notNull(),
    description: text("description").notNull(),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
  },
  (table) => [
    // Even if a future form or script forgets to validate, PostgreSQL
    // itself rejects any status outside the allowed list.
    check(
      "books_status_check",
      sql`${table.status} in ('available', 'issued')`,
    ),
  ],
);

export type Book = typeof books.$inferSelect;
export type NewBook = typeof books.$inferInsert;
