import Link from "next/link";

// Shown for unknown routes and for book ids that are invalid or do not
// exist (the detail page calls notFound() in those cases).
export default function NotFound() {
  return (
    <section className="not-found">
      <p className="code">404</p>
      <h1>This shelf is empty</h1>
      <p>
        The page or book you asked for is not in the catalog. It may have
        been removed, or the address may be mistyped.
      </p>
      <Link className="button" href="/">
        Browse the catalog
      </Link>
    </section>
  );
}
