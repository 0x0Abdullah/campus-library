import { and, count, desc, eq, ilike, or, type SQL } from "drizzle-orm";
import Link from "next/link";
import { getDb } from "@/db/client";
import { BOOK_STATUSES, books, type BookStatus } from "@/db/schema";
import { formatDate, statusLabel } from "@/lib/format";

// The catalog always reads fresh data from the database (counts, filters
// and search results must reflect the latest issue/return actions).
export const dynamic = "force-dynamic";

type SearchParams = Promise<{ q?: string; status?: string }>;

// In a LIKE pattern, % and _ are wildcards. Escaping them (and the escape
// character itself) makes a visitor's search text match literally, so
// searching for "%" finds books containing a percent sign instead of
// matching every book in the catalog.
function escapeLike(term: string): string {
  return term.replace(/[\\%_]/g, (ch) => `\\${ch}`);
}

function catalogHref(q: string, status: string): string {
  const params = new URLSearchParams();
  if (q) params.set("q", q);
  if (status) params.set("status", status);
  const query = params.toString();
  return query ? `/?${query}` : "/";
}

export default async function CatalogPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const params = await searchParams;
  const q = (params.q ?? "").trim().slice(0, 100);
  const rawStatus = (params.status ?? "").trim();
  const status: BookStatus | "" = (BOOK_STATUSES as readonly string[]).includes(
    rawStatus,
  )
    ? (rawStatus as BookStatus)
    : "";
  const invalidStatus = rawStatus !== "" && status === "";

  const db = getDb();

  // Extra feature (b): search box. The visitor's text is sent to
  // PostgreSQL as a bound parameter through Drizzle's ilike(), never
  // pasted into the SQL string, so quotes or SQL fragments typed into
  // the box are treated as plain text to search for.
  const conditions: SQL[] = [];
  if (status) conditions.push(eq(books.status, status));
  if (q) {
    const pattern = `%${escapeLike(q)}%`;
    conditions.push(
      or(
        ilike(books.title, pattern),
        ilike(books.author, pattern),
        ilike(books.category, pattern),
      )!,
    );
  }

  const [rows, [total], [available], [issued]] = await Promise.all([
    db
      .select()
      .from(books)
      .where(conditions.length ? and(...conditions) : undefined)
      .orderBy(desc(books.createdAt), desc(books.id)),
    db.select({ value: count() }).from(books),
    db
      .select({ value: count() })
      .from(books)
      .where(eq(books.status, "available")),
    db
      .select({ value: count() })
      .from(books)
      .where(eq(books.status, "issued")),
  ]);

  const filtering = q !== "" || status !== "";

  return (
    <>
      <section className="hero">
        <p className="eyebrow">Campus Library Management</p>
        <h1>Find a book, check the shelf, issue it.</h1>
        <p className="lede">
          Browse the campus catalog, search by title, author or category,
          and see at a glance which books are on the shelf and which are
          already issued to a reader.
        </p>
        <div className="counts" aria-label="Catalog totals">
          <div className="count-card">
            <strong>{total.value}</strong>
            <span>Books in catalog</span>
          </div>
          <div className="count-card available">
            <strong>{available.value}</strong>
            <span>Available</span>
          </div>
          <div className="count-card issued">
            <strong>{issued.value}</strong>
            <span>Issued</span>
          </div>
        </div>
      </section>

      <div className="toolbar">
        <form className="search-form" action="/" method="get" role="search">
          <label htmlFor="q">Search by title, author or category</label>
          <input
            id="q"
            name="q"
            type="search"
            defaultValue={q}
            placeholder="Search title, author or category…"
          />
          {status ? <input type="hidden" name="status" value={status} /> : null}
          <button type="submit">Search</button>
        </form>
        <nav className="chips" aria-label="Filter by status">
          <Link
            className={`chip${status === "" ? " active" : ""}`}
            href={catalogHref(q, "")}
          >
            All books
          </Link>
          <Link
            className={`chip${status === "available" ? " active" : ""}`}
            href={catalogHref(q, "available")}
          >
            Available
          </Link>
          <Link
            className={`chip${status === "issued" ? " active" : ""}`}
            href={catalogHref(q, "issued")}
          >
            Issued
          </Link>
        </nav>
      </div>

      {invalidStatus ? (
        <p className="notice">
          That status filter is not recognised, so it was ignored and all
          matching books are shown.
        </p>
      ) : null}

      <p className="result-note" aria-live="polite">
        {filtering
          ? `${rows.length} book${rows.length === 1 ? "" : "s"} found` +
            (q ? ` for “${q}”` : "") +
            (status ? ` with status ${statusLabel(status).toLowerCase()}` : "") +
            "."
          : "Showing the whole catalog, newest additions first."}{" "}
        {filtering ? <Link href="/">Clear search and filters</Link> : null}
      </p>

      {rows.length === 0 ? (
        <div className="empty">
          <h2>No books found</h2>
          <p>
            Nothing in the catalog matches that search yet. Try a shorter
            word, or clear the search to browse every book.
          </p>
          <Link className="button" href="/">
            Show all books
          </Link>
        </div>
      ) : (
        <section className="grid" aria-label="Book catalog">
          {rows.map((book) => (
            <article className="book-card" key={book.id}>
              <h2>
                <Link href={`/books/${book.id}`}>{book.title}</Link>
              </h2>
              <p className="author">by {book.author}</p>
              <div className="meta">
                <span className={`badge ${book.status}`}>
                  {statusLabel(book.status)}
                </span>
                <span className="category-tag">{book.category}</span>
                <span>{book.shelfLocation}</span>
                <span>Added {formatDate(book.createdAt)}</span>
              </div>
            </article>
          ))}
        </section>
      )}
    </>
  );
}
