"use client";

import { useEffect, useRef, useState } from "react";
import Modal from "./Modal";
import { BOOK_CONDITIONS, BOOK_GENRES } from "@/lib/books";
import type { ApiBook, Condition } from "@/lib/books";
import { apiFetch } from "@/lib/api";

/**
 * Add Book modal — submits directly to POST /api/books with multipart/form-data.
 * On success, calls onAdd(newBook) so the parent can append it to the list.
 */
export default function AddBookModal({
  open,
  onClose,
  onAdd,
}: {
  open: boolean;
  onClose: () => void;
  onAdd: (book: ApiBook) => void;
}) {
  const [coverPreview, setCoverPreview] = useState("");
  const [coverFile, setCoverFile] = useState<File | null>(null);
  const [title, setTitle] = useState("");
  const [author, setAuthor] = useState("");
  const [genre, setGenre] = useState<string>(BOOK_GENRES[0]);
  const [condition, setCondition] = useState<Condition>(BOOK_CONDITIONS[0]);
  const [available, setAvailable] = useState(true);
  const [description, setDescription] = useState("");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  const fileRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (open) {
      setCoverPreview("");
      setCoverFile(null);
      setTitle("");
      setAuthor("");
      setGenre(BOOK_GENRES[0]);
      setCondition(BOOK_CONDITIONS[0]);
      setAvailable(true);
      setDescription("");
      setErrors({});
      setSubmitting(false);
    }
  }, [open]);

  function handleCoverFile(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    setCoverFile(f);
    const reader = new FileReader();
    reader.onload = () => setCoverPreview(reader.result as string);
    reader.readAsDataURL(f);
  }

  async function submit() {
    const next: Record<string, string> = {};
    if (!title.trim()) next.title = "Title is required.";
    if (!author.trim()) next.author = "Author is required.";
    setErrors(next);
    if (Object.keys(next).length) return;

    setSubmitting(true);

    try {
      const formData = new FormData();
      formData.append("title", title.trim());
      formData.append("author", author.trim());
      formData.append("genre", genre);
      formData.append("book_condition", condition);
      formData.append("description", description.trim());
      // availability is set to AVAILABLE by default on POST;
      // if user toggled it off we leave default and update after add
      if (coverFile) {
        formData.append("image", coverFile);
      }

      const { ok, body } = await apiFetch<{ book_id: number }>("/api/books", {
        method: "POST",
        body: formData,
      });

      if (!ok) {
        const msg =
          Array.isArray(body.error) && (body.error as Array<{msg:string}>).length > 0
            ? (body.error as Array<{msg:string}>)[0].msg
            : body.message || "Failed to add book.";
        setErrors({ form: msg });
        return;
      }

      const bookId = body.data?.book_id;

      // If user marked it as NOT available, update immediately
      if (!available && bookId) {
        await apiFetch(`/api/books/${bookId}`, {
          method: "PUT",
          json: { availability: "PENDING" },
        });
      }

      // Build a local ApiBook object for instant UI update (no refetch needed)
      const newBook: ApiBook = {
        book_id: bookId!,
        title: title.trim(),
        author: author.trim(),
        genre,
        description: description.trim() || null,
        book_condition: condition,
        availability: available ? "AVAILABLE" : "PENDING",
        image_url: null, // server stores the filename; we use preview URL in UI
        created_at: new Date().toISOString(),
      };

      // Attach the preview URL temporarily so the card shows the cover right away
      if (coverPreview) {
        (newBook as ApiBook & { _localPreview: string })._localPreview = coverPreview;
      }

      onAdd(newBook);
      onClose();
    } catch {
      setErrors({ form: "Unable to reach the server." });
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Add a book to your library"
      size="lg"
      footer={
        <>
          <button type="button" onClick={onClose} disabled={submitting} className="btn btn-secondary">
            Cancel
          </button>
          <button type="button" onClick={submit} disabled={submitting} className="btn btn-primary">
            {submitting ? "Adding…" : "Add to library"}
          </button>
        </>
      }
    >
      <div className="grid sm:grid-cols-[140px_1fr] gap-6">
        {/* Cover upload */}
        <div>
          <div
            className="aspect-[2/3] w-full overflow-hidden rounded-xl border border-[color:var(--color-card)] bg-[color:var(--color-secondary)] cursor-pointer"
            onClick={() => fileRef.current?.click()}
            title="Click to upload a cover image"
          >
            {coverPreview ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={coverPreview} alt="Cover preview" className="h-full w-full object-cover" />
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
                    Click to upload cover
                  </p>
                </div>
              </div>
            )}
          </div>
          <input
            ref={fileRef}
            type="file"
            accept="image/jpeg,image/png,image/jpg,image/webp"
            className="hidden"
            onChange={handleCoverFile}
          />
        </div>

        {/* Fields */}
        <div className="space-y-4">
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
              <select value={genre} onChange={(e) => setGenre(e.target.value)} className={cls(false) + " appearance-none"}>
                {BOOK_GENRES.map((g) => (<option key={g} value={g}>{g}</option>))}
              </select>
            </Field>
            <Field label="Condition">
              <select value={condition} onChange={(e) => setCondition(e.target.value as Condition)} className={cls(false) + " appearance-none"}>
                {BOOK_CONDITIONS.map((c) => (<option key={c} value={c}>{c}</option>))}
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
                available ? "bg-[color:var(--color-primary)]" : "bg-[color:var(--color-text-secondary)]/40"
              }`}
            >
              <span className={`inline-block h-5 w-5 transform rounded-full bg-white shadow transition-transform duration-200 ${available ? "translate-x-[22px]" : "translate-x-0.5"}`} />
            </button>
          </label>

          {errors.form && (
            <p className="t-small text-red-600" role="alert">{errors.form}</p>
          )}
        </div>
      </div>
    </Modal>
  );
}

// ─── Sub-components ────────────────────────────────────────────────────────────

function Field({ label, hint, error, children }: { label: string; hint?: string; error?: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="block t-small font-semibold text-[color:var(--color-primary)] mb-1.5">{label}</span>
      {children}
      {error ? (
        <span className="block t-small mt-1 text-red-600">{error}</span>
      ) : hint ? (
        <span className="block t-small mt-1 text-[color:var(--color-text-secondary)]">{hint}</span>
      ) : null}
    </label>
  );
}

function cls(invalid: boolean) {
  return `w-full rounded-xl border bg-[color:var(--color-background)] px-4 py-2.5 t-body text-[color:var(--color-text-primary)] placeholder:text-[color:var(--color-text-secondary)] focus:outline-none focus:ring-2 focus:ring-[color:var(--color-accent)]/60 focus:border-transparent ${
    invalid ? "border-red-400" : "border-[color:var(--color-card)]"
  }`;
}