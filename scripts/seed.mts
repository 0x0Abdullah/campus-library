// Inserts six sample catalog books so the library is not empty on first
// run. Safe to re-run: if the table already has rows, nothing changes.
// Run after migrating:  npm run db:seed
import { count } from "drizzle-orm";
import { getDb } from "../db/client";
import { books, type NewBook } from "../db/schema";

const DAY = 24 * 60 * 60 * 1000;
const now = Date.now();

// Listed oldest first; the staggered created_at values make the
// newest-first ordering on the home page easy to see. Four books are
// available and two are issued, so both filter chips have results.
const sampleBooks: NewBook[] = [
  {
    title: "Calculus: Early Transcendentals",
    author: "James Stewart",
    category: "Mathematics",
    isbn: "9781285740621",
    status: "available",
    shelfLocation: "Shelf M-2, Row 3",
    description:
      "Single and multivariable calculus with worked examples and end-of-chapter exercises for first-year courses.",
    createdAt: new Date(now - 6 * DAY),
  },
  {
    title: "Database System Concepts",
    author: "Silberschatz, Korth and Sudarshan",
    category: "Computer Science",
    isbn: "9780073523323",
    status: "issued",
    shelfLocation: "Shelf CS-4, Row 1",
    description:
      "Relational model, SQL, normalisation, transactions and recovery, with practical design chapters.",
    createdAt: new Date(now - 5 * DAY),
  },
  {
    title: "Computer Networking: A Top-Down Approach",
    author: "James Kurose and Keith Ross",
    category: "Computer Science",
    isbn: "9780133594140",
    status: "available",
    shelfLocation: "Shelf CS-5, Row 2",
    description:
      "Starts at the application layer and works down to the link layer, with Wireshark labs and socket programming.",
    createdAt: new Date(now - 4 * DAY),
  },
  {
    title: "Introduction to Algorithms",
    author: "Cormen, Leiserson, Rivest and Stein",
    category: "Computer Science",
    isbn: "9780262046305",
    status: "available",
    shelfLocation: "Shelf CS-2, Row 4",
    description:
      "Sorting, data structures, graph algorithms and dynamic programming, explained with proofs and pseudocode.",
    createdAt: new Date(now - 3 * DAY),
  },
  {
    title: "Clean Code",
    author: "Robert C. Martin",
    category: "Computer Science",
    isbn: "9780132350884",
    status: "issued",
    shelfLocation: "Shelf CS-6, Row 1",
    description:
      "Naming, functions, formatting and refactoring habits that keep a codebase readable for the next programmer.",
    createdAt: new Date(now - 2 * DAY),
  },
  {
    title: "Artificial Intelligence: A Modern Approach",
    author: "Stuart Russell and Peter Norvig",
    category: "Computer Science",
    isbn: "9780134610993",
    status: "available",
    shelfLocation: "Shelf CS-7, Row 2",
    description:
      "Search, knowledge representation, machine learning and robotics, the standard reference for AI courses.",
    createdAt: new Date(now - 1 * DAY),
  },
];

async function main() {
  const db = getDb();
  const [{ value }] = await db.select({ value: count() }).from(books);
  if (value > 0) {
    console.log(`Seed skipped: the books table already has ${value} row(s).`);
    return;
  }
  await db.insert(books).values(sampleBooks);
  console.log(`Seeded ${sampleBooks.length} sample library books.`);
}

// PGlite keeps the Node process alive while its database is open, so a
// short script like this one must exit explicitly when it is done.
main()
  .then(() => process.exit(0))
  .catch((error) => {
    console.error("Seeding failed:", error);
    process.exit(1);
  });
