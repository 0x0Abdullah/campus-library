import Link from "next/link";
import { BOOK_CATEGORIES } from "@/db/schema";
import { addBook } from "./actions";

type SearchParams = Promise<{ error?: string }>;

// Messages for the error codes the Server Action can send back. Keeping
// the wording here means the URL only ever carries a short code.
const ERROR_MESSAGES: Record<string, string> = {
  title: "Please enter a book title between 2 and 120 characters.",
  author: "Please enter the author name (2 to 80 characters).",
  category: "Please choose one of the listed categories.",
  isbn_format:
    "That ISBN does not look right. Enter a 10- or 13-digit ISBN, with or without hyphens.",
  isbn_duplicate:
    "A book with this ISBN is already in the catalog, so nothing was saved. Check the ISBN and try again.",
  status: "Please choose whether the book is available or issued.",
  shelf: "Please enter the shelf location (2 to 60 characters), for example Shelf CS-3, Row 2.",
  description:
    "Please write a short description of at least 10 characters (maximum 600).",
};

export default async function AddBookPage({
  searchParams,
}: {
  searchParams: SearchParams;
}) {
  const { error } = await searchParams;
  const errorMessage = error ? ERROR_MESSAGES[error] : undefined;

  return (
    <section className="form-card">
      <p className="eyebrow">Catalog management</p>
      <h1>Add a book</h1>
      <p className="lede">
        Add a new copy to the campus catalog. Every field is checked on the
        server before anything is saved.
      </p>

      {errorMessage ? (
        <p className="error-box" role="alert">
          {errorMessage}
        </p>
      ) : null}

      <form action={addBook}>
        <div className="field">
          <label htmlFor="title">Title</label>
          <input id="title" name="title" type="text" maxLength={120} required />
        </div>

        <div className="field">
          <label htmlFor="author">Author</label>
          <input id="author" name="author" type="text" maxLength={80} required />
        </div>

        <div className="form-row">
          <div className="field">
            <label htmlFor="category">Category</label>
            <select id="category" name="category" required defaultValue="">
              <option value="" disabled>
                Choose a category
              </option>
              {BOOK_CATEGORIES.map((category) => (
                <option key={category} value={category}>
                  {category}
                </option>
              ))}
            </select>
          </div>

          <div className="field">
            <label htmlFor="status">Status</label>
            <select id="status" name="status" required defaultValue="available">
              <option value="available">Available</option>
              <option value="issued">Issued</option>
            </select>
          </div>
        </div>

        <div className="form-row">
          <div className="field">
            <label htmlFor="isbn">ISBN</label>
            <input
              id="isbn"
              name="isbn"
              type="text"
              inputMode="numeric"
              placeholder="978-0-13-235088-4"
              required
            />
            <p className="hint">
              10 or 13 digits, hyphens optional. Each ISBN can be catalogued
              only once.
            </p>
          </div>

          <div className="field">
            <label htmlFor="shelfLocation">Shelf location</label>
            <input
              id="shelfLocation"
              name="shelfLocation"
              type="text"
              maxLength={60}
              placeholder="Shelf CS-3, Row 2"
              required
            />
          </div>
        </div>

        <div className="field">
          <label htmlFor="description">Description</label>
          <textarea
            id="description"
            name="description"
            rows={4}
            maxLength={600}
            required
          />
          <p className="hint">One or two sentences about what the book covers.</p>
        </div>

        <button type="submit">Add to catalog</button>
      </form>

      <Link className="back-link" href="/">
        ← Back to the catalog
      </Link>
    </section>
  );
}
