"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import type { ApiBook } from "@/lib/books";
import { BOOK_GENRES } from "@/lib/books";
import { apiFetch } from "@/lib/api";
import LibraryBookCard from "@/components/app/LibraryBookCard";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

type Filter = {
  search: string;
  genre: string;
};

export default function LibraryPage() {
  const [books, setBooks] = useState<ApiBook[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<Filter>({ search: "", genre: "" });
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const debounceRef = useRef<ReturnType<typeof setTimeout>>(null);

  const LIMIT = 12;

  const fetchBooks = useCallback(
    async (q: string, genre: string, p: number, replace = false) => {
      setLoading(true);
      setError(null);

      let result: { ok: boolean; body: { success: boolean; data: { books: ApiBook[] } | null } };

      if (q.trim()) {
        result = await apiFetch<{ books: ApiBook[] }>(`/api/books/search?q=${encodeURIComponent(q.trim())}`);
      } else {
        result = await apiFetch<{ books: ApiBook[] }>(`/api/books?page=${p}&limit=${LIMIT}`);
      }

      setLoading(false);

      if (result.ok && result.body.data) {
        const newBooks = result.body.data.books;

        // Client-side genre filter (backend search doesn't support genre filter)
        const filtered = genre ? newBooks.filter((b) => b.genre === genre) : newBooks;

        if (replace) {
          setBooks(filtered);
        } else {
          setBooks((prev) => {
            // Deduplicate by book_id
            const ids = new Set(prev.map((b) => b.book_id));
            return [...prev, ...filtered.filter((b) => !ids.has(b.book_id))];
          });
        }

        setHasMore(newBooks.length === LIMIT && !q.trim());
      } else {
        setError("Failed to load books. Please try again.");
      }
    },
    []
  );

  // Initial load
  useEffect(() => {
    fetchBooks("", "", 1, true);
  }, [fetchBooks]);

  // Search + genre filter with debounce
  useEffect(() => {
    if (debounceRef.current) clearTimeout(debounceRef.current);
    debounceRef.current = setTimeout(() => {
      setPage(1);
      fetchBooks(filter.search, filter.genre, 1, true);
    }, 350);
    return () => {
      if (debounceRef.current) clearTimeout(debounceRef.current);
    };
  }, [filter, fetchBooks]);

  function loadMore() {
    const next = page + 1;
    setPage(next);
    fetchBooks(filter.search, filter.genre, next, false);
  }

  return (
    <div className="mx-auto max-w-6xl">
      {/* Header */}
      <div className="mb-8">
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[color:var(--color-primary)]">
          Book Library
        </h1>
        <p className="t-body mt-2 text-[color:var(--color-text-secondary)]">
          Browse books available for exchange from readers in Chattogram.
        </p>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-8">
        {/* Search */}
        <div className="relative flex-1">
          <svg
            className="absolute left-3.5 top-1/2 -translate-y-1/2 text-[color:var(--color-text-secondary)]"
            xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="18" height="18"
            fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden
          >
            <circle cx="11" cy="11" r="7" />
            <path d="M21 21l-4.35-4.35" />
          </svg>
          <input
            type="search"
            placeholder="Search by title, author, or genre…"
            value={filter.search}
            onChange={(e) => setFilter((f) => ({ ...f, search: e.target.value }))}
            className="w-full rounded-xl border border-[color:var(--color-card)] bg-[color:var(--color-background)] pl-10 pr-4 py-3 t-body text-[color:var(--color-text-primary)] placeholder:text-[color:var(--color-text-secondary)] focus:outline-none focus:ring-2 focus:ring-[color:var(--color-accent)]/60 focus:border-transparent"
          />
        </div>

        {/* Genre filter */}
        <select
          value={filter.genre}
          onChange={(e) => setFilter((f) => ({ ...f, genre: e.target.value }))}
          className="rounded-xl border border-[color:var(--color-card)] bg-[color:var(--color-background)] px-4 py-3 t-body text-[color:var(--color-text-primary)] focus:outline-none focus:ring-2 focus:ring-[color:var(--color-accent)]/60 appearance-none sm:w-52"
        >
          <option value="">All genres</option>
          {BOOK_GENRES.map((g) => (<option key={g} value={g}>{g}</option>))}
        </select>
      </div>

      {/* Error state */}
      {error && !loading && (
        <div className="paper-card p-8 text-center mb-6">
          <p className="t-body text-red-600">{error}</p>
          <button onClick={() => fetchBooks(filter.search, filter.genre, page, true)} className="btn btn-secondary mt-4 !py-2 !px-5">Retry</button>
        </div>
      )}

      {/* Skeleton loader */}
      {loading && books.length === 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="paper-card overflow-hidden animate-pulse">
              <div className="aspect-[2/3] w-full bg-[color:var(--color-secondary)]" />
              <div className="p-4 space-y-2">
                <div className="h-4 bg-[color:var(--color-secondary)] rounded w-3/4" />
                <div className="h-3 bg-[color:var(--color-secondary)] rounded w-1/2" />
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Book grid */}
      {!loading && books.length === 0 && !error && (
        <div className="paper-card flex flex-col items-center text-center p-12">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80" width="64" height="64" fill="none" stroke="currentColor" strokeWidth="1.6" className="text-[color:var(--color-primary)]/60 mb-4" aria-hidden>
            <circle cx="40" cy="40" r="28" />
            <path d="M30 40h20M40 30v20" />
          </svg>
          <h2 className="t-card text-[color:var(--color-primary)]">No books found</h2>
          <p className="t-body mt-2 text-[color:var(--color-text-secondary)]">
            {filter.search || filter.genre ? "Try a different search or filter." : "Be the first to add a book to BoiVerse!"}
          </p>
          {(filter.search || filter.genre) && (
            <button onClick={() => setFilter({ search: "", genre: "" })} className="btn btn-secondary mt-4 !py-2 !px-5">Clear filters</button>
          )}
        </div>
      )}

      {books.length > 0 && (
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
          {books.map((book) => (
            <LibraryBookCard key={book.book_id} book={book} />
          ))}
        </div>
      )}

      {/* Load more */}
      {hasMore && !loading && books.length > 0 && !filter.search && (
        <div className="flex justify-center mt-10">
          <button onClick={loadMore} className="btn btn-secondary !px-8">Load more</button>
        </div>
      )}

      {/* Bottom spinner (loading more pages) */}
      {loading && books.length > 0 && (
        <div className="flex justify-center mt-8">
          <svg className="animate-spin h-6 w-6 text-[color:var(--color-primary)]" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
            <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
            <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"/>
          </svg>
        </div>
      )}
    </div>
  );
}
