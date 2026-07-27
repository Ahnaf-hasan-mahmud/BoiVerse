"use client";

import { useEffect, useRef, useState } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import { apiFetch } from "@/lib/api";
import type { ApiBook } from "@/lib/books";
import LibraryBookCard from "@/components/app/LibraryBookCard";
import Link from "next/link";

export default function SearchPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const initialQuery = searchParams.get("q") || "";
  
  const [query, setQuery] = useState(initialQuery);
  const [results, setResults] = useState<ApiBook[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [hasSearched, setHasSearched] = useState(!!initialQuery);
  const inputRef = useRef<HTMLInputElement>(null);

  // Debounce the actual API call
  useEffect(() => {
    if (!query.trim()) {
      setResults([]);
      setHasSearched(false);
      return;
    }

    const timer = setTimeout(async () => {
      setLoading(true);
      setError(null);
      setHasSearched(true);

      const { ok, body } = await apiFetch<{ books: ApiBook[] }>(`/api/books/search?q=${encodeURIComponent(query.trim())}`);
      
      setLoading(false);
      if (ok && body.data) {
        setResults(body.data.books);
        
        // Update URL to make it shareable, without triggering a full page reload
        const newParams = new URLSearchParams();
        newParams.set("q", query.trim());
        window.history.replaceState(null, "", `?${newParams.toString()}`);
      } else {
        setError("Search failed. Please try again.");
      }
    }, 400);

    return () => clearTimeout(timer);
  }, [query]);

  // Focus input on mount if no query
  useEffect(() => {
    if (!initialQuery) {
      inputRef.current?.focus();
    }
  }, [initialQuery]);

  return (
    <div className="mx-auto max-w-5xl">
      {/* Search Header */}
      <div className="mb-8">
        <h1 className="font-display text-3xl sm:text-4xl font-semibold text-[color:var(--color-primary)]">
          Search
        </h1>
        <p className="t-body mt-2 text-[color:var(--color-text-secondary)]">
          Find specific books or authors in the community.
        </p>
      </div>

      {/* Search Input Box */}
      <div className="relative mb-10 max-w-2xl">
        <svg
          className="absolute left-4 top-1/2 -translate-y-1/2 text-[color:var(--color-primary)]"
          xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="22" height="22"
          fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden
        >
          <circle cx="11" cy="11" r="7" />
          <path d="M21 21l-4.35-4.35" />
        </svg>
        <input
          ref={inputRef}
          type="search"
          placeholder="Type a book title, author, or genre…"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          className="w-full rounded-2xl border-2 border-[color:var(--color-card)] bg-[color:var(--color-background)] pl-12 pr-4 py-4 font-display text-lg text-[color:var(--color-text-primary)] placeholder:text-[color:var(--color-text-secondary)] focus:outline-none focus:border-[color:var(--color-accent)]/80 focus:ring-4 focus:ring-[color:var(--color-accent)]/20 shadow-sm transition-all"
        />
        {loading && (
          <div className="absolute right-4 top-1/2 -translate-y-1/2">
            <svg className="animate-spin h-5 w-5 text-[color:var(--color-primary)]" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"/>
            </svg>
          </div>
        )}
      </div>

      {/* Error state */}
      {error && !loading && (
        <div className="paper-card p-8 text-center text-red-600 mb-8">
          <p className="t-body">{error}</p>
        </div>
      )}

      {/* Results Area */}
      {!hasSearched ? (
        <div className="flex flex-col items-center justify-center p-12 text-center">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80" width="64" height="64" fill="none" stroke="currentColor" strokeWidth="1.6" className="text-[color:var(--color-primary)]/40 mb-4" aria-hidden>
            <circle cx="36" cy="36" r="22" />
            <path d="M60 60l-8.5-8.5" />
          </svg>
          <h2 className="t-card text-[color:var(--color-primary)]">What are you looking for?</h2>
          <p className="t-body mt-2 text-[color:var(--color-text-secondary)] max-w-sm">
            Search the entire catalogue of books available for exchange.
          </p>
          <Link href="/app/library" className="btn btn-secondary mt-6">
            Browse all books instead
          </Link>
        </div>
      ) : results.length > 0 ? (
        <div className="space-y-4">
          <p className="t-small font-semibold text-[color:var(--color-text-secondary)] uppercase tracking-wide">
            {results.length} Result{results.length === 1 ? "" : "s"}
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
            {results.map((book) => (
              <LibraryBookCard key={book.book_id} book={book} />
            ))}
          </div>
        </div>
      ) : !loading ? (
        <div className="paper-card flex flex-col items-center text-center p-12">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 80 80" width="64" height="64" fill="none" stroke="currentColor" strokeWidth="1.6" className="text-[color:var(--color-primary)]/60 mb-4" aria-hidden>
            <circle cx="40" cy="40" r="28" />
            <path d="M30 40h20M40 30v20" />
          </svg>
          <h2 className="t-card text-[color:var(--color-primary)]">No exact matches</h2>
          <p className="t-body mt-2 text-[color:var(--color-text-secondary)]">
            We couldn't find any books matching "{query}".
          </p>
        </div>
      ) : null}
    </div>
  );
}