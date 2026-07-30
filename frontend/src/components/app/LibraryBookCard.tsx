"use client";

import { useState, useEffect } from "react";
import type { ApiBook } from "@/lib/books";
import { getBookImageUrl } from "@/lib/books";
import { useAuth } from "@/lib/authStore";
import RequestExchangeModal from "@/components/exchange/RequestExchangeModal";
import { apiFetch } from "@/lib/api";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

let requestedBooksCache: Set<number> | null = null;
let requestedBooksPromise: Promise<Set<number>> | null = null;

function fetchRequestedBooks(): Promise<Set<number>> {
  if (requestedBooksCache) return Promise.resolve(requestedBooksCache);
  if (requestedBooksPromise) return requestedBooksPromise;

  requestedBooksPromise = apiFetch<{ requests: any[] }>("/api/exchanges/sent").then((res) => {
    if (res.ok && res.body.data?.requests) {
      requestedBooksCache = new Set(res.body.data.requests.map((r) => r.request.requested_book_id));
      return requestedBooksCache;
    }
    return new Set<number>();
  });
  return requestedBooksPromise;
}

/**
 * A read-only book card used in the public feed, search results, and dashboard.
 * Displays the book cover, details, and owner information.
 */
export default function LibraryBookCard({ book }: { book: ApiBook }) {
  const { user } = useAuth();
  const [modalOpen, setModalOpen] = useState(false);
  const [requestSent, setRequestSent] = useState(false);

  useEffect(() => {
    if (user && Number(user.user_id) !== Number(book.owner_id) && book.availability === "AVAILABLE") {
      fetchRequestedBooks().then(set => {
        if (set.has(book.book_id)) {
          setRequestSent(true);
        }
      });
    }
  }, [user, book.owner_id, book.book_id, book.availability]);

  const coverUrl = getBookImageUrl(book.image_url);
  const ownerAvatar = book.owner_picture
    ? book.owner_picture.startsWith("http")
      ? book.owner_picture
      : `${API_BASE}/uploads/profile/${book.owner_picture}`
    : null;

  return (
    <article className="paper-card overflow-hidden flex flex-col group hover:shadow-lg transition-shadow">
      {/* Cover */}
      <div className="relative aspect-[2/3] w-full overflow-hidden bg-[color:var(--color-secondary)]">
        {coverUrl ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={coverUrl} alt={`Cover of ${book.title}`} className="h-full w-full object-cover group-hover:scale-105 transition-transform duration-300" />
        ) : (
          <div className="flex h-full w-full items-center justify-center p-6 text-center" style={{ background: "linear-gradient(135deg, var(--color-secondary), var(--color-card))" }}>
            <div>
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="28" height="28" fill="none" stroke="currentColor" strokeWidth="1.4" className="mx-auto mb-2 text-[color:var(--color-primary)]/60" aria-hidden>
                <path d="M4 4h4v16H4zM10 4h4v16h-4zM14 5l5 1.5-2.8 15.5-5-1.5z" />
              </svg>
              <p className="font-display text-sm font-semibold leading-tight text-[color:var(--color-primary)]">{book.title}</p>
            </div>
          </div>
        )}

        {/* Available badge */}
        <span className="absolute top-3 left-3 inline-flex items-center gap-1 rounded-full px-2 py-0.5 t-small font-medium bg-[color:var(--color-accent)]/90 text-white backdrop-blur">
          <span className="h-1.5 w-1.5 rounded-full bg-current opacity-80" />
          Available
        </span>
      </div>

      {/* Meta */}
      <div className="flex flex-1 flex-col p-4">
        <h3 className="font-display text-base font-semibold leading-snug text-[color:var(--color-primary)] line-clamp-2">{book.title}</h3>
        <p className="t-small text-[color:var(--color-text-secondary)] mt-0.5">by {book.author}</p>

        <div className="mt-2 flex flex-wrap gap-1">
          <span className="rounded-full bg-[color:var(--color-secondary)] px-2 py-0.5 t-small text-[color:var(--color-text-primary)]">{book.genre}</span>
          <span className="rounded-full border border-[color:var(--color-card)] px-2 py-0.5 t-small text-[color:var(--color-text-secondary)]">{book.book_condition}</span>
        </div>

        {/* Owner */}
        {book.owner_name && (
          <div className="mt-auto pt-3 flex flex-col gap-1.5">
            <div className="flex items-center gap-2">
              <div className="h-6 w-6 rounded-full overflow-hidden bg-[color:var(--color-secondary)] shrink-0">
                {ownerAvatar ? (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img src={ownerAvatar} alt={book.owner_name} className="h-full w-full object-cover" />
                ) : (
                  <div className="h-full w-full flex items-center justify-center t-small font-bold text-[color:var(--color-primary)]">
                    {book.owner_name[0]}
                  </div>
                )}
              </div>
              <span className="t-small text-[color:var(--color-text-secondary)] truncate">{book.owner_username ? `@${book.owner_username}` : book.owner_name}</span>
            </div>
            {book.owner_location && (
              <div className="flex items-center gap-1.5 text-[color:var(--color-text-secondary)] opacity-80">
                <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="12" height="12" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden>
                  <path d="M12 22s7-7.5 7-13a7 7 0 0 0-14 0c0 5.5 7 13 7 13Z" />
                  <circle cx="12" cy="9" r="2.5" />
                </svg>
                <span className="text-[11px] font-medium leading-none tracking-wide">{book.owner_location}, Chattogram</span>
              </div>
            )}
          </div>
        )}

        {/* Action Button */}
        {user && Number(user.user_id) !== Number(book.owner_id) && book.availability === "AVAILABLE" && (
          <div className="mt-4 pt-4 border-t border-[color:var(--color-card)]">
            <button 
              type="button" 
              onClick={() => setModalOpen(true)}
              disabled={requestSent}
              className="w-full btn btn-secondary !py-2 t-small"
            >
              {requestSent ? "Request Sent" : "Request Exchange"}
            </button>
          </div>
        )}
      </div>

      {modalOpen && (
        <RequestExchangeModal
          open={modalOpen}
          requestedBook={book}
          onClose={() => setModalOpen(false)}
          onSuccess={() => setRequestSent(true)}
        />
      )}
    </article>
  );
}
