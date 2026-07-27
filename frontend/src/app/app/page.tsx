"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useAuth } from "@/lib/authStore";
import { apiFetch } from "@/lib/api";
import type { ApiBook } from "@/lib/books";
import LibraryBookCard from "@/components/app/LibraryBookCard";

export default function AppHomePage() {
  const { user } = useAuth();
  const [recentBooks, setRecentBooks] = useState<ApiBook[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchRecent() {
      // Fetch the 4 most recent available books
      const { ok, body } = await apiFetch<{ books: ApiBook[] }>("/api/books?page=1&limit=4");
      if (ok && body.data) {
        setRecentBooks(body.data.books);
      }
      setLoading(false);
    }
    fetchRecent();
  }, []);

  return (
    <div className="mx-auto max-w-5xl space-y-12">
      {/* Welcome Banner */}
      <section className="relative overflow-hidden rounded-3xl bg-[color:var(--color-card)] shadow-[var(--shadow-soft)] p-8 sm:p-12">
        <div
          className="absolute inset-0 opacity-20 pointer-events-none"
          style={{ background: "linear-gradient(135deg, #102A43 0%, #1f3a5c 45%, #C49A3A 110%)" }}
          aria-hidden
        />
        <div className="relative z-10 flex flex-col sm:flex-row items-center sm:justify-between gap-6">
          <div>
            <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[color:var(--color-primary)]">
              Welcome back, {user?.full_name?.split(" ")[0] || "Reader"}!
            </h1>
            <p className="t-body mt-2 text-[color:var(--color-text-secondary)] max-w-xl">
              Ready to find your next great read? Explore what your community in Chattogram is sharing right now.
            </p>
          </div>
          <Link href="/app/library" className="btn btn-primary whitespace-nowrap !px-8 !py-3">
            Browse Library
          </Link>
        </div>
      </section>

      {/* Recently Added Books */}
      <section>
        <div className="flex items-center justify-between mb-6">
          <h2 className="font-display text-2xl font-semibold text-[color:var(--color-primary)]">
            Recently Added
          </h2>
          <Link href="/app/library" className="t-nav text-[color:var(--color-accent)] hover:underline">
            View all →
          </Link>
        </div>

        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="paper-card overflow-hidden animate-pulse">
                <div className="aspect-[2/3] w-full bg-[color:var(--color-secondary)]" />
                <div className="p-4 space-y-2">
                  <div className="h-4 bg-[color:var(--color-secondary)] rounded w-3/4" />
                  <div className="h-3 bg-[color:var(--color-secondary)] rounded w-1/2" />
                </div>
              </div>
            ))}
          </div>
        ) : recentBooks.length > 0 ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {recentBooks.map((book) => (
              <LibraryBookCard key={book.book_id} book={book} />
            ))}
          </div>
        ) : (
          <div className="paper-card p-10 text-center">
            <p className="t-body text-[color:var(--color-text-secondary)]">No books available right now.</p>
          </div>
        )}
      </section>

      {/* Quick Stats / Info */}
      <section className="grid sm:grid-cols-3 gap-6">
        <div className="paper-card p-6 border-t-4 border-t-[color:var(--color-accent)]">
          <h3 className="font-display text-lg font-semibold text-[color:var(--color-primary)]">Share Your Books</h3>
          <p className="t-small text-[color:var(--color-text-secondary)] mt-2 mb-4">
            Have books gathering dust? Add them to your library and let others read them.
          </p>
          <Link href="/app/profile" className="t-small font-semibold text-[color:var(--color-primary)] hover:text-[color:var(--color-accent)]">
            Go to My Library →
          </Link>
        </div>
        <div className="paper-card p-6 border-t-4 border-t-[#2E5EAA]">
          <h3 className="font-display text-lg font-semibold text-[color:var(--color-primary)]">Request Exchanges</h3>
          <p className="t-small text-[color:var(--color-text-secondary)] mt-2 mb-4">
            Find a book you like? Request it from the owner and arrange an exchange.
          </p>
          <Link href="/app/exchange" className="t-small font-semibold text-[color:var(--color-primary)] hover:text-[color:var(--color-accent)]">
            View Requests →
          </Link>
        </div>
        <div className="paper-card p-6 border-t-4 border-t-[#1f3a5c]">
          <h3 className="font-display text-lg font-semibold text-[color:var(--color-primary)]">Connect with Readers</h3>
          <p className="t-small text-[color:var(--color-text-secondary)] mt-2 mb-4">
            Message other readers to coordinate pickups and discuss your favorite reads.
          </p>
          <Link href="/app/messages" className="t-small font-semibold text-[color:var(--color-primary)] hover:text-[color:var(--color-accent)]">
            Open Messages →
          </Link>
        </div>
      </section>
    </div>
  );
}