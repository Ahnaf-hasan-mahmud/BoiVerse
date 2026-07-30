"use client";

import { useEffect, useRef, useState } from "react";
import Modal from "./Modal";
import { BOOK_CONDITIONS } from "@/lib/books";
import type { ApiBook, Condition } from "@/lib/books";
import { apiFetch } from "@/lib/api";
import { getBookImageUrl } from "@/lib/books";

/**
 * Edit Book modal — submits to PUT /api/books/:id with multipart/form-data.
 * On success, calls onUpdate(updatedBook) so the parent can update the list.
 */
export default function EditBookModal({
  open,
  onClose,
  onUpdate,
  book,
}: {
  open: boolean;
  onClose: () => void;
  onUpdate: (book: ApiBook) => void;
  book: ApiBook | null;
}) {
  const [coverPreview, setCoverPreview] = useState("");
  const [coverFile, setCoverFile] = useState<File | null>(null);
  
  const [condition, setCondition] = useState<Condition>(BOOK_CONDITIONS[0]);
  const [description, setDescription] = useState("");
  
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);

  const fileRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (open && book) {
      setCoverPreview(book.image_url ? getBookImageUrl(book.image_url) : "");
      setCoverFile(null);
      setCondition(book.book_condition as Condition);
      setDescription(book.description || "");
      setErrors({});
      setSubmitting(false);
    }
  }, [open, book]);

  function handleCoverFile(e: React.ChangeEvent<HTMLInputElement>) {
    const f = e.target.files?.[0];
    if (!f) return;
    setCoverFile(f);
    const reader = new FileReader();
    reader.onload = () => setCoverPreview(reader.result as string);
    reader.readAsDataURL(f);
  }

  async function submit() {
    if (!book) return;
    setErrors({});
    setSubmitting(true);

    try {
      const formData = new FormData();
      formData.append("book_condition", condition);
      formData.append("description", description.trim());
      if (coverFile) {
        formData.append("image", coverFile);
      }

      const { ok, body } = await apiFetch<{ book_id: number }>(`/api/books/${book.book_id}`, {
        method: "PUT",
        body: formData,
      });

      if (!ok) {
        const msg =
          Array.isArray(body.error) && (body.error as Array<{msg:string}>).length > 0
            ? (body.error as Array<{msg:string}>)[0].msg
            : body.message || "Failed to update book.";
        setErrors({ form: msg });
        return;
      }

      // Build a local updated ApiBook object for instant UI update
      const updatedBook: ApiBook = {
        ...book,
        book_condition: condition,
        description: description.trim() || null,
      };

      // Attach the preview URL temporarily so the card shows the new cover right away
      if (coverPreview && coverFile) {
        (updatedBook as ApiBook & { _localPreview: string })._localPreview = coverPreview;
      }

      onUpdate(updatedBook);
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
      title="Edit Book Information"
      size="md"
      footer={
        <>
          <button type="button" onClick={onClose} disabled={submitting} className="btn btn-secondary">
            Cancel
          </button>
          <button type="button" onClick={submit} disabled={submitting} className="btn btn-primary">
            {submitting ? "Saving…" : "Save Changes"}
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
            title="Click to change cover image"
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
                    Upload cover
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
          <Field label="Condition">
            <select value={condition} onChange={(e) => setCondition(e.target.value as Condition)} className={cls(false) + " appearance-none"}>
              {BOOK_CONDITIONS.map((c) => (<option key={c} value={c}>{c}</option>))}
            </select>
          </Field>

          <Field label="Bio (Description)">
            <textarea
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              rows={4}
              placeholder="A short pitch, your thoughts, or condition notes."
              className={cls(false) + " resize-none"}
            />
          </Field>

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
