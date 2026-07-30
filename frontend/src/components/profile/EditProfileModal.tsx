"use client";

import { useEffect, useRef, useState } from "react";
import Modal from "./Modal";
import DefaultAvatar from "./Avatar";
import { CHATTOGRAM_THANAS } from "@/lib/thanas";
import type { Thana } from "@/lib/thanas";
import type { AuthUser } from "@/lib/authStore";
import { apiFetch } from "@/lib/api";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";

function getAvatarUrl(picture: string | null): string {
  if (!picture) return "";
  if (picture.startsWith("http") || picture.startsWith("data:")) return picture;
  return `${API_BASE}/uploads/profile/${picture}`;
}

/**
 * Edit Profile modal.
 * Submits to PUT /api/users/profile via apiFetch.
 * Calls onSave() (no arguments) after success so the parent can refreshProfile().
 */
export default function EditProfileModal({
  open,
  user,
  onClose,
  onSave,
}: {
  open: boolean;
  user: AuthUser;
  onClose: () => void;
  onSave: () => void;
}) {
  const [avatarPreview, setAvatarPreview] = useState<string>("");
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [fullName, setFullName] = useState(user.full_name);
  const [bio, setBio] = useState(user.bio ?? "");
  const [thana, setThana] = useState<Thana | string>(user.location ?? "Pahartali");
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [submitting, setSubmitting] = useState(false);
  const fileRef = useRef<HTMLInputElement | null>(null);

  // Reset form whenever the modal opens.
  useEffect(() => {
    if (open) {
      setAvatarPreview(getAvatarUrl(user.profile_picture));
      setAvatarFile(null);
      setFullName(user.full_name);
      setBio(user.bio ?? "");
      setThana(user.location ?? "Pahartali");
      setErrors({});
      setSubmitting(false);
    }
  }, [open, user]);

  const handleFile = (file: File | null) => {
    if (!file) return;
    setAvatarFile(file);
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") setAvatarPreview(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (!fullName.trim()) next.fullName = "Please enter your full name.";
    if (bio.length > 280) next.bio = "Bio must be 280 characters or fewer.";
    setErrors(next);
    if (Object.keys(next).length) return;

    setSubmitting(true);

    try {
      // Build a multipart/form-data body so the backend's multer can handle the file.
      const formData = new FormData();
      formData.append("full_name", fullName.trim());
      formData.append("bio", bio.trim());
      formData.append("location", thana as string);
      if (avatarFile) {
        formData.append("profile_picture", avatarFile);
      }

      const { ok, body } = await apiFetch("/api/users/profile", {
        method: "PUT",
        body: formData,
        // Do NOT set Content-Type — the browser sets it with the correct boundary for FormData.
      });

      if (!ok) {
        setErrors({ form: body.message || "Failed to save profile." });
        return;
      }

      onSave();
      onClose();
    } catch {
      setErrors({ form: "Unable to reach the server." });
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <Modal
      open={open}
      onClose={onClose}
      title="Edit profile"
      footer={
        <>
          <button
            type="button"
            onClick={onClose}
            disabled={submitting}
            className="btn btn-secondary"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={(e) => submit(e as unknown as React.FormEvent)}
            disabled={submitting}
            className="btn btn-primary"
          >
            {submitting ? "Saving…" : "Save changes"}
          </button>
        </>
      }
    >
      <form onSubmit={submit} className="space-y-6">
        {/* Avatar */}
        <div className="flex items-center gap-5">
          <div className="h-24 w-24 overflow-hidden rounded-full border border-[color:var(--color-card)] bg-[color:var(--color-secondary)] shrink-0">
            {avatarPreview ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={avatarPreview}
                alt="Avatar preview"
                className="h-full w-full object-cover"
              />
            ) : (
              <DefaultAvatar size={96} />
            )}
          </div>
          <div>
            <input
              ref={fileRef}
              type="file"
              accept="image/jpeg,image/png,image/jpg,image/webp"
              hidden
              onChange={(e) => handleFile(e.target.files?.[0] ?? null)}
            />
            <button
              type="button"
              onClick={() => fileRef.current?.click()}
              className="btn btn-secondary !py-2 !px-4 !text-sm"
            >
              Upload photo
            </button>
            {avatarPreview && (
              <button
                type="button"
                onClick={() => {
                  setAvatarPreview("");
                  setAvatarFile(null);
                }}
                className="ml-2 t-small text-[color:var(--color-text-secondary)] hover:text-red-600 transition-colors"
              >
                Remove
              </button>
            )}
            <p className="t-small mt-2 text-[color:var(--color-text-secondary)]">
              JPG, PNG or WEBP, max 5 MB. Square works best.
            </p>
          </div>
        </div>

        {/* Full name */}
        <Field
          label="Full name"
          error={errors.fullName}
          input={
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              className={inputCls(!!errors.fullName)}
              placeholder="Your name as it should appear on BoiVerse"
            />
          }
        />

        {/* Email (read-only) */}
        <Field
          label="Email"
          hint="Email is set at signup and can't be changed here."
          input={
            <input
              type="email"
              value={user.email}
              readOnly
              className="w-full rounded-xl border border-[color:var(--color-card)] bg-[color:var(--color-secondary)] px-4 py-3 t-body text-[color:var(--color-text-secondary)] cursor-not-allowed"
            />
          }
        />

        {/* Thana / Location */}
        <Field
          label="Nearest thana"
          hint="Used to connect you with readers nearby in Chattogram."
          input={
            <select
              value={thana}
              onChange={(e) => setThana(e.target.value as Thana)}
              className={inputCls(false) + " appearance-none"}
            >
              {CHATTOGRAM_THANAS.map((t) => (
                <option key={t} value={t}>
                  {t}
                </option>
              ))}
            </select>
          }
        />

        {/* Bio */}
        <Field
          label="Bio"
          hint={`${bio.length}/280 characters.`}
          error={errors.bio}
          input={
            <textarea
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              rows={4}
              maxLength={280}
              placeholder="Tell other readers a little about yourself."
              className={inputCls(!!errors.bio) + " resize-none"}
            />
          }
        />

        {errors.form && (
          <p className="t-small text-red-600" role="alert">
            {errors.form}
          </p>
        )}
      </form>
    </Modal>
  );
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function Field({
  label,
  hint,
  error,
  input,
}: {
  label: string;
  hint?: string;
  error?: string;
  input: React.ReactNode;
}) {
  return (
    <label className="block">
      <span className="block t-nav font-semibold text-[color:var(--color-primary)]">
        {label}
      </span>
      <div className="mt-1.5">{input}</div>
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

function inputCls(invalid: boolean) {
  return `w-full rounded-xl border bg-[color:var(--color-background)] px-4 py-3 t-body text-[color:var(--color-text-primary)] placeholder:text-[color:var(--color-text-secondary)] focus:outline-none focus:ring-2 focus:ring-[color:var(--color-accent)]/60 focus:border-transparent ${
    invalid ? "border-red-400" : "border-[color:var(--color-card)]"
  }`;
}