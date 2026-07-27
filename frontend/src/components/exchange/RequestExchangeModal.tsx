"use client";

import { useEffect, useState } from "react";
import Modal from "@/components/profile/Modal";
import type { ApiBook } from "@/lib/books";
import { getBookImageUrl } from "@/lib/books";
import { apiFetch } from "@/lib/api";

export default function RequestExchangeModal({
  open,
  requestedBook,
  onClose,
  onSuccess,
}: {
  open: boolean;
  requestedBook: ApiBook;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const [myBooks, setMyBooks] = useState<ApiBook[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedBookId, setSelectedBookId] = useState<number | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (open) {
      setSelectedBookId(null);
      setError(null);
      setSubmitting(false);
      
      // Fetch user's available books
      const fetchMyBooks = async () => {
        setLoading(true);
        const { ok, body } = await apiFetch<{ books: ApiBook[] }>("/api/books/my-books");
        if (ok && body.data) {
          // Filter to only show AVAILABLE books
          setMyBooks(body.data.books.filter(b => b.availability === "AVAILABLE"));
        } else {
          setError("Failed to load your library.");
        }
        setLoading(false);
      };
      
      fetchMyBooks();
    }
  }, [open]);

  const submit = async () => {
    if (!selectedBookId) {
      setError("Please select a book to offer.");
      return;
    }

    setSubmitting(true);
    setError(null);

    const { ok, body } = await apiFetch("/api/exchanges", {
      method: "POST",
      json: {
        requested_book_id: requestedBook.book_id,
        offered_book_id: selectedBookId,
      },
    });

    if (ok) {
      onSuccess();
      onClose();
    } else {
      setError(body.message || "Failed to send request.");
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Request Exchange"
      size="md"
      footer={
        <>
          <button type="button" onClick={onClose} disabled={submitting} className="btn btn-secondary">
            Cancel
          </button>
          <button type="button" onClick={submit} disabled={submitting || !selectedBookId || myBooks.length === 0} className="btn btn-primary">
            {submitting ? "Sending..." : "Send Request"}
          </button>
        </>
      }
    >
      <div className="space-y-6">
        {/* Requested Book Info */}
        <div className="flex gap-4 p-4 rounded-xl bg-[color:var(--color-secondary)]">
          <div className="h-20 w-14 shrink-0 rounded overflow-hidden bg-[color:var(--color-card)]">
            {requestedBook.image_url ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={getBookImageUrl(requestedBook.image_url)} alt="" className="h-full w-full object-cover" />
            ) : null}
          </div>
          <div>
            <p className="t-small font-semibold text-[color:var(--color-text-secondary)] uppercase tracking-wide">You are requesting</p>
            <p className="font-display text-lg font-semibold text-[color:var(--color-primary)] leading-tight mt-1">{requestedBook.title}</p>
            <p className="t-small text-[color:var(--color-text-secondary)]">from {requestedBook.owner_username ? `@${requestedBook.owner_username}` : requestedBook.owner_name}</p>
          </div>
        </div>

        {/* Offer selection */}
        <div>
          <h3 className="font-display text-lg font-semibold text-[color:var(--color-primary)] mb-3">
            What will you offer in return?
          </h3>
          
          {loading ? (
            <div className="flex justify-center py-6">
              <svg className="animate-spin h-6 w-6 text-[color:var(--color-primary)]" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"/>
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z"/>
              </svg>
            </div>
          ) : myBooks.length === 0 ? (
            <div className="p-4 border rounded-xl border-amber-200 bg-amber-50 text-amber-800 text-sm">
              You don't have any available books in your library to offer. Add some books to your library first!
            </div>
          ) : (
            <div className="space-y-2 max-h-60 overflow-y-auto pr-2">
              {myBooks.map((book) => (
                <label
                  key={book.book_id}
                  className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition-colors ${
                    selectedBookId === book.book_id
                      ? "border-[color:var(--color-accent)] bg-[color:var(--color-accent)]/5"
                      : "border-[color:var(--color-card)] hover:bg-[color:var(--color-secondary)]"
                  }`}
                >
                  <input
                    type="radio"
                    name="offered_book"
                    value={book.book_id}
                    checked={selectedBookId === book.book_id}
                    onChange={() => setSelectedBookId(book.book_id)}
                    className="h-4 w-4 text-[color:var(--color-accent)] focus:ring-[color:var(--color-accent)]"
                  />
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-[color:var(--color-primary)] truncate">{book.title}</p>
                    <p className="text-xs text-[color:var(--color-text-secondary)] truncate">by {book.author} • {book.book_condition}</p>
                  </div>
                </label>
              ))}
            </div>
          )}
        </div>

        {error && (
          <p className="t-small text-red-600 bg-red-50 p-3 rounded-lg border border-red-100">{error}</p>
        )}
      </div>
    </Modal>
  );
}
