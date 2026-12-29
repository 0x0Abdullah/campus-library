"use server";

import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";
import { notFound, redirect } from "next/navigation";
import { getDb } from "@/db/client";
import { books } from "@/db/schema";

// Issue / return toggle: the one management action of this mini library.
// An available book becomes issued, an issued book becomes available
// again. The current status is read from the database (never trusted
// from the form), then the catalog and detail pages are revalidated so
// the counts, badges and filters reflect the change immediately.
export async function toggleBookStatus(formData: FormData) {
  const id = Number(formData.get("id"));
  if (!Number.isInteger(id) || id <= 0) notFound();

  const db = getDb();
  const [book] = await db.select().from(books).where(eq(books.id, id)).limit(1);
  if (!book) notFound();

  const nextStatus = book.status === "available" ? "issued" : "available";
  await db
    .update(books)
    .set({ status: nextStatus })
    .where(eq(books.id, id));

  revalidatePath("/");
  revalidatePath(`/books/${id}`);
  redirect(`/books/${id}`);
}
