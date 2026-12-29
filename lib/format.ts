import type { BookStatus } from "@/db/schema";

// Human-readable labels for the status values stored in the database.
export const STATUS_LABELS: Record<BookStatus, string> = {
  available: "Available",
  issued: "Issued",
};

export function statusLabel(value: string): string {
  return STATUS_LABELS[value as BookStatus] ?? value;
}

export function formatDate(date: Date): string {
  return new Intl.DateTimeFormat("en-GB", {
    day: "numeric",
    month: "short",
    year: "numeric",
  }).format(date);
}

// ISBNs are stored without hyphens or spaces (and with an upper-case X),
// so "978-0-13-235088-4" and "9780132350884" are recognised as the same
// book by the UNIQUE constraint instead of slipping in as duplicates.
export function normaliseIsbn(value: string): string {
  return value.replace(/[-\s]/g, "").toUpperCase();
}

// Basic format check only: ISBN-10 (9 digits + digit/X) or ISBN-13
// (13 digits). The check digit itself is not verified in this lab.
export function isValidIsbn(value: string): boolean {
  return /^(\d{9}[\dX]|\d{13})$/.test(normaliseIsbn(value));
}
