"use client";

import type { Book } from "@/lib/books";

/**
 * Single book tile rendered on the profile "Library" tab.
 * - Cover image (or a stylized cover-fallback when missing)
 * - Title + author
 * - Genre chip
 * - Condition chip
 * - Availability toggle (calls back to the parent)
 * - Remove-from-library button
 */
export default function BookCard({
  book,
  onToggleAvailable,
  onRemove,
}: {
  book: Book;
  onToggleAvailable: () => void;
  onRemove: () => void;
}) {
  return (
    <article className="paper-card overflow-hidden flex flex-col">
      {/* Cover */}
      <div className="relative aspect-[2/3] w-full overflow-hidden bg-[color:var(--color-secondary)]">
        {book.cover ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={book.cover}
            alt={`Cover of ${book.title}`}
            className="h-full w-full object-cover"
          />
        ) : (
          <div
            className="flex h-full w-full items-center justify-center p-6 text-center"
            style={{
              background:
                "linear-gradient(135deg, var(--color-secondary), var(--color-card))",
            }}
          >
            <div>
              <svg
                xmlns="http://www.w3.org/2000/svg"
                viewBox="0 0 24 24"
                width="28"
                height="28"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.4"
                className="mx-auto mb-2 text-[color:var(--color-primary)]/60"
                aria-hidden
              >
                <path d="M4 4h4v16H4zM10 4h4v16h-4zM14 5l5 1.5-2.8 15.5-5-1.5z" />
              </svg>
              <p className="font-display text-base font-semibold leading-tight text-[color:var(--color-primary)]">
                {book.title}
              </p>
              <p className="t-small mt-1 text-[color:var(--color-text-secondary)]">
                {book.author}
              </p>
            </div>
          </div>
        )}

        {/* Availability ribbon */}
        <span
          className={`absolute top-3 left-3 inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 t-small font-medium backdrop-blur ${
            book.available
              ? "bg-[color:var(--color-accent)]/90 text-white"
              : "bg-[color:var(--color-primary)]/85 text-[color:var(--color-background)]"
          }`}
        >
          <span className="h-1.5 w-1.5 rounded-full bg-current opacity-80" />
          {book.available ? "Available" : "On loan"}
        </span>
      </div>

      {/* Meta */}
      <div className="flex flex-1 flex-col p-4">
        <h3 className="font-display text-lg font-semibold leading-snug text-[color:var(--color-primary)]">
          {book.title}
        </h3>
        <p className="t-small text-[color:var(--color-text-secondary)]">
          by {book.author}
        </p>

        <div className="mt-3 flex flex-wrap gap-1.5">
          <span className="rounded-full bg-[color:var(--color-secondary)] px-2.5 py-0.5 t-small text-[color:var(--color-text-primary)]">
            {book.genre}
          </span>
          <span className="rounded-full border border-[color:var(--color-card)] px-2.5 py-0.5 t-small text-[color:var(--color-text-secondary)]">
            {book.condition}
          </span>
        </div>

        {book.description && (
          <p className="t-small mt-3 line-clamp-2 text-[color:var(--color-text-secondary)]">
            {book.description}
          </p>
        )}

        {/* Actions */}
        <div className="mt-auto pt-4 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onToggleAvailable}
            className="t-small font-medium text-[color:var(--color-primary)] hover:text-[color:var(--color-accent)] transition-colors"
          >
            {book.available ? "Mark on loan" : "Mark available"}
          </button>
          <button
            type="button"
            onClick={onRemove}
            aria-label={`Remove ${book.title}`}
            className="p-1.5 rounded-lg text-[color:var(--color-text-secondary)] hover:text-red-600 hover:bg-red-50 transition-colors"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 24 24"
              width="16"
              height="16"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden
            >
              <path d="M3 6h18M8 6V4h8v2M6 6l1 14h10l1-14" />
            </svg>
          </button>
        </div>
      </div>
    </article>
  );
}