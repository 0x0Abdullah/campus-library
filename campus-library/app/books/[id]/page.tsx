import { eq } from "drizzle-orm";
import Link from "next/link";
import { notFound } from "next/navigation";
import { getDb } from "@/db/client";
import { books } from "@/db/schema";
import { formatDate, statusLabel } from "@/lib/format";
import { toggleBookStatus } from "./actions";

// Always read the book's current status from the database.
export const dynamic = "force-dynamic";

type Params = Promise<{ id: string }>;

export default async function BookDetailPage({ params }: { params: Params }) {
  const { id: rawId } = await params;

  // Anything that is not a positive whole number cannot be a book id,
  // so it gets the same styled 404 as an id that does not exist.
  if (!/^\d+$/.test(rawId)) notFound();
  const id = Number(rawId);
  if (!Number.isSafeInteger(id) || id <= 0) notFound();

  const db = getDb();
  const [book] = await db.select().from(books).where(eq(books.id, id)).limit(1);
  if (!book) notFound();

  const isAvailable = book.status === "available";

  return (
    <>
      <article className="detail">
        <p className="eyebrow">{book.category}</p>
        <h1>{book.title}</h1>
        <p className="author">by {book.author}</p>
        <p>
          <span className={`badge ${book.status}`}>
            {statusLabel(book.status)}
          </span>
        </p>
        <p>{book.description}</p>

        <dl className="detail-grid">
          <div>
            <dt>ISBN</dt>
            <dd>{book.isbn}</dd>
          </div>
          <div>
            <dt>Shelf location</dt>
            <dd>{book.shelfLocation}</dd>
          </div>
          <div>
            <dt>Category</dt>
            <dd>{book.category}</dd>
          </div>
          <div>
            <dt>Added to catalog</dt>
            <dd>{formatDate(book.createdAt)}</dd>
          </div>
        </dl>

        <div className="manage-box">
          <form action={toggleBookStatus}>
            <input type="hidden" name="id" value={book.id} />
            <button type="submit">
              {isAvailable ? "Issue this book" : "Return this book"}
            </button>
          </form>
          <p>
            {isAvailable
              ? "This copy is on the shelf. Issuing it marks it as issued in the catalog."
              : "This copy is with a reader. Returning it makes it available again."}
          </p>
        </div>
      </article>
      <Link className="back-link" href="/">
        ← Back to the catalog
      </Link>
    </>
  );
}
