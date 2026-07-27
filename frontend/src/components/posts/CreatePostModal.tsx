"use client";

import { useState } from "react";
import Modal from "@/components/profile/Modal";
import { apiFetch } from "@/lib/api";

export default function CreatePostModal({
  open,
  onClose,
  onSuccess,
}: {
  open: boolean;
  onClose: () => void;
  onSuccess: () => void;
}) {
  const [content, setContent] = useState("");
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const removeImage = () => {
    setImageFile(null);
    if (imagePreview) URL.revokeObjectURL(imagePreview);
    setImagePreview(null);
  };

  const submit = async () => {
    if (!content.trim() && !imageFile) {
      setError("Please add text or an image to post.");
      return;
    }

    setSubmitting(true);
    setError(null);

    const formData = new FormData();
    if (content.trim()) formData.append("content", content.trim());
    if (imageFile) formData.append("image", imageFile);

    try {
      const { ok, body } = await apiFetch("/api/posts", {
        method: "POST",
        body: formData,
      });

      if (ok) {
        setContent("");
        removeImage();
        onSuccess();
        onClose();
      } else {
        setError(body.message || "Failed to create post.");
      }
    } catch (err) {
      setError("An unexpected error occurred.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Create Post"
      size="md"
      footer={
        <>
          <button type="button" onClick={onClose} disabled={submitting} className="btn btn-secondary">
            Cancel
          </button>
          <button type="button" onClick={submit} disabled={submitting || (!content.trim() && !imageFile)} className="btn btn-primary">
            {submitting ? "Posting..." : "Post"}
          </button>
        </>
      }
    >
      <div className="space-y-4">
        <textarea
          value={content}
          onChange={(e) => setContent(e.target.value)}
          placeholder="What's on your mind? Share a review, ask for recommendations..."
          className="w-full h-32 rounded-xl border border-[color:var(--color-card)] bg-[color:var(--color-secondary)] p-4 t-body focus:outline-none focus:border-[color:var(--color-accent)] focus:ring-1 focus:ring-[color:var(--color-accent)] resize-none"
        />

        {imagePreview && (
          <div className="relative rounded-xl overflow-hidden bg-[color:var(--color-card)] h-48 border border-[color:var(--color-card)]">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img src={imagePreview} alt="Preview" className="w-full h-full object-contain" />
            <button
              onClick={removeImage}
              className="absolute top-2 right-2 bg-black/60 text-white p-1.5 rounded-full hover:bg-black/80 transition-colors"
            >
              <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
            </button>
          </div>
        )}

        <div className="flex items-center gap-2">
          <label className="btn btn-secondary !py-2 cursor-pointer flex items-center gap-2 text-sm">
            <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>
            Add Photo
            <input type="file" accept="image/*" onChange={handleImageChange} className="hidden" />
          </label>
        </div>

        {error && (
          <p className="t-small text-red-600 bg-red-50 p-3 rounded-lg border border-red-100">{error}</p>
        )}
      </div>
    </Modal>
  );
}
