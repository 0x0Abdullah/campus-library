# Campus Library Management

Web Engineering — Open Ended Lab: a small data-driven Next.js app for a
campus library catalog. Students and library staff can browse the catalog,
search it, add new books, and issue or return a copy from its detail page.

Student: Muhammad Abdullah — Roll #: 2430-0119 — BSCS, 5th Semester

> **Topic note:** the brief pre-approves (A) Lost and Found, (B) Book Swap
> and (C) Study Group Finder, and says a student's own idea should be
> proposed to the instructor before starting. This library topic is an
> own-idea choice, so it should be confirmed with the instructor; the
> pre-approved fallback is option B, Book Swap.

## How to run

You need Node.js installed. Open a terminal inside this project folder
(the folder that contains `package.json`), then run these in order:

```bash
npm install        # 1. download the packages (first time only)
npm run db:migrate # 2. create the database table from the migration
npm run db:seed    # 3. add 6 sample books
npm run dev        # 4. start the website
```

Then open <http://localhost:3000> in your browser.

Production check (must pass before submitting):

```bash
npm run build      # builds the app; must finish without errors
npm start          # runs the built app at http://localhost:3000
```

No environment variables or accounts are needed. The database files are
created locally in `data/pgdata/` (excluded from the submitted ZIP; the
migrate + seed steps above recreate them). Only one program can open the
PGlite database at a time, so stop the dev server (Ctrl+C) before running
`db:migrate` or `db:seed` again.

## Pages

| URL | What it does | File |
| --- | --- | --- |
| `/` | Catalog: live counts (total / available / issued), search box, All/Available/Issued filter chips, book cards newest first | `app/page.tsx` |
| `/books/[id]` | Detail page: all fields, status badge, and an Issue/Return button (Server Action). Unknown or invalid id shows the 404 page | `app/books/[id]/page.tsx`, `app/books/[id]/actions.ts` |
| `/books/new` | Add page: form handled by a Server Action with server-side validation | `app/books/new/page.tsx`, `app/books/new/actions.ts` |

Every page shares `app/layout.tsx` (skip link, header, navigation bar,
footer) and plain CSS in `app/globals.css` — no UI library.

## Database

Drizzle ORM + PGlite (PostgreSQL running inside the app, no server to
install). One table, `books`, defined in `db/schema.ts`:

| Column | Type | Why |
| --- | --- | --- |
| `id` | serial, primary key | Unique number for each book; used in `/books/[id]` |
| `title` | text, NOT NULL | Book title shown on cards and in search |
| `author` | text, NOT NULL | Author name, also searchable |
| `category` | text, NOT NULL | Shelf category, also searchable |
| `isbn` | text, NOT NULL, UNIQUE | Identifies the edition; the same ISBN cannot be catalogued twice |
| `status` | text, NOT NULL, CHECK | Exactly `available` or `issued` |
| `shelf_location` | text, NOT NULL | Where the copy lives, e.g. "Shelf CS-4, Row 1" |
| `description` | text, NOT NULL | One or two sentences about the book |
| `created_at` | timestamp, default now, NOT NULL | Lets the catalog show newest additions first |

**Constraints and why:** every column is `NOT NULL` so a catalog entry can
never be missing its title, ISBN or shelf. `UNIQUE` on `isbn` stops the
same edition being added twice, and the `CHECK` constraint
(`books_status_check`) makes the database itself reject any status other
than `available`/`issued` — so even if form validation had a bug, bad
values still cannot be saved. This is defence in depth: validate in the
Server Action *and* constrain in the database.

The table is created by a **generated** migration
(`drizzle/0000_friendly_sleeper.sql`, produced by `npm run db:generate`
from the schema — never hand-written) and applied by `npm run db:migrate`.
`npm run db:seed` inserts 6 sample books (4 available, 2 issued) and is
safe to re-run: if rows already exist it prints a message and changes
nothing.

**Out of scope on purpose:** members, fines, due dates and issue history
would each need their own table. The brief asks for one table and a small
app, so this version manages the catalog and each copy's available/issued
status only.

## Add-form validation (server-side)

`app/books/new/actions.ts` is a Server Action (`"use server"`). It trims
every field and checks: title 2–120 characters, author 2–80, category one
of the listed categories, ISBN a valid basic format (10 or 13 digits,
hyphens optional, stored without hyphens), status `available`/`issued`,
shelf location 2–60, description 10–600. A duplicate ISBN is also
rejected. If anything is invalid, **nothing is saved** and the visitor
returns to `/books/new?error=<code>`, where the form shows a clear error
message. On success the row is inserted, the catalog is revalidated, and
the visitor is redirected to the new book's detail page `/books/<new id>`.

## Extra feature (b): search box

The catalog search (`/?q=...`) matches the visitor's text against title,
author and category using Drizzle's `ilike()` with the text sent as a
**bound parameter** — it is never pasted into the SQL string, so quotes or
SQL fragments typed into the box are searched for as plain text. The LIKE
wildcards `%`, `_` and `\` in the search text are escaped, so they match
literally instead of matching everything. Search combines with the status
filter, e.g. `/?q=computer&status=available`. An unrecognised status value
is ignored with an on-screen note instead of crashing.

Try: search `database` (1 book), search `mathematics` (category match),
search `zzzz` (no-results message), search `%` (no books — the wildcard is
treated as text).

## Requirement → file map (for the viva)

1. **Next.js App Router + TypeScript, shared layout + nav** —
   `app/layout.tsx`, `app/globals.css` (simple CSS, no UI library).
2. **Drizzle + PGlite, one table, 4+ columns, constraints, generated
   migration, seed with 5+ rows** — `db/schema.ts`, `db/client.ts`,
   `drizzle.config.ts`, `drizzle/0000_friendly_sleeper.sql`,
   `scripts/seed.mts` (6 rows), `scripts/migrate.mts`.
3. **List page, newest first** — `app/page.tsx`
   (`orderBy(desc(books.createdAt), desc(books.id))`).
4. **Detail page, dynamic route, 404 via `notFound()`** —
   `app/books/[id]/page.tsx`, `app/not-found.tsx`.
5. **Add page, Server Action, server validation, redirect to detail** —
   `app/books/new/page.tsx`, `app/books/new/actions.ts`.
6. **Extra (b) search box with a parameterised query** — `app/page.tsx`
   (`ilike()` + escaped wildcards, combined with the status filter).
7. **Issue/return management action** — `app/books/[id]/actions.ts`
   (reads the current status from the database, flips it, revalidates).

## Manual test checklist

- `/` shows 6 seeded cards, newest (Artificial Intelligence) first,
  counts 6 total / 4 available / 2 issued.
- Available chip shows 4 books; Issued chip shows 2.
- Search `database` → 1 book; search `zzzz` → "No books found";
  search `%` → no books (wildcard treated as text).
- Search `computer` with the Available chip → 3 books.
- Click a card → detail page shows ISBN, shelf, category and an
  Issue/Return button; clicking it flips the status and the counts.
- `/books/999` and `/books/abc` show the 404 page.
- `/books/new` with a short title or a bad ISBN → error message, nothing
  saved (catalog count unchanged). Adding an ISBN that already exists →
  duplicate error, nothing saved.
- `/books/new` with valid data → lands on the new detail page, and the
  book appears first on `/`.
- `npm run build` passes.
