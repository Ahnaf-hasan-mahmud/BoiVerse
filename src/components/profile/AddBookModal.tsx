"use client";

import { useEffect, useState } from "react";
import Modal from "./Modal";
import { BOOK_CONDITIONS, BOOK_GENRES } from "@/lib/books";
import type { Book } from "@/lib/books";

/**
 * Add Book drawer — used inside the profile "Library" tab.
 * Frontend-only; payload is sent to the parent's `onAdd` callback.
 */
export default function AddBookModal({
  open,
  onClose,
  onAdd,
}: {
  open: boolean;
  onClose: () => void;
  onAdd: (book: Omit<Book, "id">) => void;
}) {
  const [cover, setCover] = useState("");
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [genre, setGenre] = useState<string>(BOOK_GENRES[0]);
  const [condition, setCondition] = useState<Book["condition"]>(BOOK_CONDITIONS[0]);
  const [available, setAvailable] = useState(true);
  const [description, setDescription] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (open) {
      setCover("");
      setTitle("");
      setAuthor("");
      setGenre(BOOK_GENRES[0]);
      setCondition(BOOK_CONDITIONS[0]);
      setAvailable(true);
      setDescription("");
      setErrors({});
    }
  }, [open]);

  const submit = () => {
    const next: Record<string, string> = {};
    if (!title.trim()) next.title = "Title is required.";
    if (!author.trim()) next.author = "Author is required.";
    setErrors(next);
    if (Object.keys(next).length) return;

    onAdd({
      cover: cover.trim(),
      title: title.trim(),
      author: author.trim(),
      genre,
      condition,
      available,
      description: description.trim(),
    });
    onClose();
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Add a book to your library"
      size="lg"
      footer={
        <>
          <button type="button" onClick={onClose} className="btn btn-secondary">
            Cancel
          </button>
          <button type="button" onClick={submit} className="btn btn-primary">
            Add to library
          </button>
        </>
      }
    >
      <div className="grid sm:grid-cols-[140px_1fr] gap-6">
        {/* Cover preview */}
        <div>
          <div className="aspect-[2/3] w-full overflow-hidden rounded-xl border border-[color:var(--color-card)] bg-[color:var(--color-secondary)]">
            {cover ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={cover}
                alt="Cover preview"
                className="h-full w-full object-cover"
                onError={(e) => ((e.target as HTMLImageElement).style.display = "none")}
              />
            ) : (
              <div className="flex h-full w-full items-center justify-center p-4 text-center">
                <div>
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    viewBox="0 0 24 24"
                    width="22"
                    height="22"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.4"
                    className="mx-auto mb-2 text-[color:var(--color-primary)]/60"
                    aria-hidden
                  >
                    <path d="M4 4h4v16H4zM10 4h4v16h-4zM14 5l5 1.5-2.8 15.5-5-1.5z" />
                  </svg>
                  <p className="t-small text-[color:var(--color-text-secondary)]">
                    Cover preview
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Fields */}
        <div className="space-y-4">
          <Field
            label="Cover image URL"
            hint="Paste a link to the book's cover (optional)."
          >
            <input
              type="url"
              value={cover}
              onChange={(e) => setCover(e.target.value)}
              placeholder="https://…"
              className={cls(false)}
            />
          </Field>

          <Field label="Title" error={errors.title}>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="e.g. The Midnight Library"
              className={cls(!!errors.title)}
            />
          </Field>

          <Field label="Author" error={errors.author}>
            <input
              type="text"
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              placeholder="e.g. Matt Haig"
              className={cls(!!errors.author)}
            />
          </Field>

          <div className="grid sm:grid-cols-2 gap-4">
            <Field label="Genre">
              <select
                value={genre}
                onChange={(e) => setGenre(e.target.value)}
                className={cls(false) + " appearance-none"}
              >
                {BOOK_GENRES.map((g) => (
                  <option key={g} value={g}>
                    {g}
                  </option>
                ))}
              </select>
            </Field>

            <Field label="Condition">
              <select
                value={condition}
                onChange={(e) =>
                  setCondition(e.target.value as Book["condition"])
                }
                className={cls(false) + " appearance-none"}
              >
                {BOOK_CONDITIONS.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </Field>
          </div>

          <Field label="Description">
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={3}
              placeholder="A short pitch, your thoughts, or condition notes."
              className={cls(false) + " resize-none"}
            />
          </Field>

          {/* Availability toggle */}
          <label className="flex items-center justify-between gap-3 rounded-xl border border-[color:var(--color-card)] bg-[color:var(--color-secondary)] px-4 py-3">
            <div>
              <span className="t-nav font-semibold text-[color:var(--color-primary)] block">
                Available for exchange
              </span>
              <span className="t-small text-[color:var(--color-text-secondary)]">
                Other readers can request this book.
              </span>
            </div>
            <button
              type="button"
              role="switch"
              aria-checked={available}
              onClick={() => setAvailable((v) => !v)}
              className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition-colors ${
                available
                  ? "bg-[color:var(--color-primary)]"
                  : "bg-[color:var(--color-text-secondary)]/40"
              }`}
            >
              <span
                className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform duration-200 ${
                  available ? "translate-x-[22px]" : "translate-x-0.5"
                }`}
              />
            </button>
          </label>
        </div>
      </div>
    </Modal>
  );
}

function Field({
  label,
  hint,
  error,
  children,
}: {
  label: string;
  hint?: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="block t-small font-semibold text-[color:var(--color-primary)] mb-1.5">
        {label}
      </span>
      {children}
      {error ? (
        <span className="block t-small mt-1 text-red-600">{error}</span>
      ) : hint ? (
        <span className="block t-small mt-1 text-[color:var(--color-text-secondary)]">
          {hint}
        </span>
      ) : null}
    </label>
  );
}

function cls(invalid: boolean) {
  return `w-full rounded-xl border bg-[color:var(--color-background)] px-4 py-2.5 t-body text-[color:var(--color-text-primary)] placeholder:text-[color:var(--color-text-secondary)] focus:outline-none focus:ring-2 focus:ring-[color:var(--color-accent)]/60 focus:border-transparent ${
    invalid ? "border-red-400" : "border-[color:var(--color-card)]"
  }`;
}