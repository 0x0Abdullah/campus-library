"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { getDb } from "@/db/client";
import { BOOK_CATEGORIES, BOOK_STATUSES, books } from "@/db/schema";
import { isValidIsbn, normaliseIsbn } from "@/lib/format";

// Every rule is checked here on the server, after trimming, because
// browser-side checks can be bypassed. If anything is invalid the
// visitor is sent back to the form with an error code and NOTHING is
// saved. Error codes (not free text) travel in the URL, and the form
// page turns each code into a clear message.
function fail(code: string): never {
  redirect(`/books/new?error=${code}`);
}

function field(formData: FormData, name: string): string {
  const value = formData.get(name);
  return typeof value === "string" ? value.trim() : "";
}

export async function addBook(formData: FormData) {
  const title = field(formData, "title");
  const author = field(formData, "author");
  const category = field(formData, "category");
  const isbnInput = field(formData, "isbn");
  const status = field(formData, "status");
  const shelfLocation = field(formData, "shelfLocation");
  const description = field(formData, "description");

  if (title.length < 2 || title.length > 120) fail("title");
  if (author.length < 2 || author.length > 80) fail("author");
  if (!(BOOK_CATEGORIES as readonly string[]).includes(category)) {
    fail("category");
  }
  if (!isValidIsbn(isbnInput)) fail("isbn_format");
  if (!(BOOK_STATUSES as readonly string[]).includes(status)) fail("status");
  if (shelfLocation.length < 2 || shelfLocation.length > 60) fail("shelf");
  if (description.length < 10 || description.length > 600) {
    fail("description");
  }

  const isbn = normaliseIsbn(isbnInput);
  const db = getDb();

  // Friendly duplicate check first; the UNIQUE constraint on isbn is the
  // final guard if two submissions race each other.
  const [existing] = await db
    .select({ id: books.id })
    .from(books)
    .where(eq(books.isbn, isbn))
    .limit(1);
  if (existing) fail("isbn_duplicate");

  let insertedId: number;
  try {
    const [inserted] = await db
      .insert(books)
      .values({
        title,
        author,
        category,
        isbn,
        status,
        shelfLocation,
        description,
      })
      .returning({ id: books.id });
    insertedId = inserted.id;
  } catch {
    // The only expected database rejection here is the UNIQUE ISBN
    // constraint; report it as a duplicate instead of crashing.
    fail("isbn_duplicate");
  }

  revalidatePath("/");
  redirect(`/books/${insertedId}`);
}
