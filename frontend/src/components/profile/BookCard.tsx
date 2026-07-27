"use client";

import { useState } from "react";
import type { ApiBook } from "@/lib/books";
import { getBookImageUrl } from "@/lib/books";

/**
 * Single book tile — works with ApiBook (backend shape).
 * All mutations (toggle availability, delete) are handled by the parent;
 * this component just fires the callback props.
 */
export default function BookCard({
  book,
  onToggleAvailable,
  onRemove,
  onEdit,
}: {
  book: ApiBook & { _localPreview?: string };
  onToggleAvailable: () => void;
  onRemove: () => void;
  onEdit?: () => void;
}) {
  const [removing, setRemoving] = useState(false);
  const [toggling, setToggling] = useState(false);

  const isAvailable = book.availability === "AVAILABLE";
  // Use the local preview (just uploaded) or the persisted backend URL
  const coverUrl = book._localPreview || getBookImageUrl(book.image_url);

  async function handleRemove() {
    setRemoving(true);
    await onRemove();
    // parent removes the card from the list; no need to reset state
  }

  async function handleToggle() {
    setToggling(true);
    await onToggleAvailable();
    setToggling(false);
  }

  return (
    <article className="paper-card overflow-hidden flex flex-col">
      {/* Cover */}
      <div className="relative aspect-[2/3] w-full overflow-hidden bg-[color:var(--color-secondary)]">
        {coverUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={coverUrl} alt={`Cover of ${book.title}`} className="h-full w-full object-cover" />
        ) : (
          <div
            className="flex h-full w-full items-center justify-center p-6 text-center"
            style={{ background: "linear-gradient(135deg, var(--color-secondary), var(--color-card))" }}
          >
            <div>
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="1.4" className="mx-auto mb-2 text-[color:var(--color-primary)]/60" aria-hidden>
                <path d="M4 4h4v16H4zM10 4h4v16h-4zM14 5l5 1.5-2.8 15.5-5-1.5z" />
              </svg>
              <p className="font-display text-base font-semibold leading-tight text-[color:var(--color-primary)]">{book.title}</p>
              <p className="t-small mt-1 text-[color:var(--color-text-secondary)]">{book.author}</p>
            </div>
          </div>
        )}

        {/* Availability ribbon */}
        <span className={`absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 t-small font-medium backdrop-blur ${
          isAvailable
            ? "bg-[color:var(--color-accent)]/90 text-white"
            : "bg-[color:var(--color-primary)]/85 text-[color:var(--color-background)]"
        }`}>
          <span className="h-1.5 w-1.5 rounded-full bg-current opacity-80" />
          {isAvailable ? "Available" : book.availability === "EXCHANGED" ? "Exchanged" : "Unavailable"}
        </span>
      </div>

      {/* Meta */}
      <div className="flex flex-1 flex-col p-4">
        <h3 className="font-display text-lg font-semibold leading-snug text-[color:var(--color-primary)]">{book.title}</h3>
        <p className="t-small text-[color:var(--color-text-secondary)]">by {book.author}</p>

        <div className="mt-3 flex flex-wrap gap-1.5">
          <span className="rounded-full bg-[color:var(--color-secondary)] px-2.5 py-0.5 t-small text-[color:var(--color-text-primary)]">{book.genre}</span>
          <span className="rounded-full border border-[color:var(--color-card)] px-2.5 py-0.5 t-small text-[color:var(--color-text-secondary)]">{book.book_condition}</span>
        </div>

        {book.description && (
          <p className="t-small mt-3 line-clamp-2 text-[color:var(--color-text-secondary)]">{book.description}</p>
        )}

        {/* Actions */}
        <div className="mt-auto pt-4 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={handleToggle}
            disabled={toggling || book.availability === "EXCHANGED"}
            className="t-small font-medium text-[color:var(--color-primary)] hover:text-[color:var(--color-accent)] transition-colors disabled:opacity-50 disabled:cursor-not-allowed mr-auto"
          >
            {toggling ? "…" : isAvailable ? "Mark unavailable" : "Mark available"}
          </button>
          
          {onEdit && (
            <button
              type="button"
              onClick={onEdit}
              aria-label={`Edit ${book.title}`}
              className="p-1.5 rounded-lg text-[color:var(--color-text-secondary)] hover:text-[color:var(--color-primary)] hover:bg-[color:var(--color-secondary)] transition-colors"
            >
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d="M12 20h9M16.5 3.5a2.121 2.121 0 0 1 3 3L7 19l-4 1 1-4L16.5 3.5z" />
              </svg>
            </button>
          )}

          <button
            type="button"
            onClick={handleRemove}
            disabled={removing}
            aria-label={`Remove ${book.title}`}
            className="p-1.5 rounded-lg text-[color:var(--color-text-secondary)] hover:text-red-600 hover:bg-red-50 transition-colors disabled:opacity-50"
          >
            {removing ? (
              <svg className="animate-spin h-4 w-4" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"/>
              </svg>
            ) : (
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
                <path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14" />
              </svg>
            )}
          </button>
        </div>
      </div>
    </article>
  );
}