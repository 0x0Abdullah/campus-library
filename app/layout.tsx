import type { Metadata } from "next";
import Link from "next/link";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "Campus Library Management",
  description:
    "A small library catalog for browsing, searching, adding and issuing campus books.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <body>
        <a className="skip-link" href="#main">
          Skip to main content
        </a>
        <header className="site-header">
          <div className="wrap header-inner">
            <Link className="brand" href="/">
              <span className="brand-mark" aria-hidden="true">
                CL
              </span>
              <span>
                Campus Library
                <small>Management</small>
              </span>
            </Link>
            <nav aria-label="Main navigation">
              <Link href="/">Catalog</Link>
              <Link className="nav-button" href="/books/new">
                Add a book
              </Link>
            </nav>
          </div>
        </header>
        <main id="main" className="wrap">
          {children}
        </main>
        <footer className="site-footer">
          <div className="wrap">
            Campus Library Management — Web Engineering Open Ended Lab.
            Books are issued and returned from each book&apos;s detail page.
          </div>
        </footer>
      </body>
    </html>
  );
}
