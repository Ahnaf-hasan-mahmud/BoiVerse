"use client";

import { useEffect, useRef, useState } from "react";
import Modal from "./Modal";
import DefaultAvatar from "./Avatar";
import { CHATTOGRAM_THANAS } from "@/lib/thanas";
import type { AuthUser } from "@/lib/authStore";

/**
 * Edit Profile modal.
 * Mirrors the spec's "complete your profile after first login" fields.
 *
 * The component is purely UI — the parent owns the user state and
 * receives the updated payload via onSave.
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
  onSave: (patch: Partial<Omit<AuthUser, "library">>) => void;
}) {
  const [avatar, setAvatar] = useState<string>(user.avatar);
  const [fullName, setFullName] = useState(user.fullName);
  const [username, setUsername] = useState(user.username);
  const [bio, setBio] = useState(user.bio);
  const [thana, setThana] = useState(user.thana);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const fileRef = useRef<HTMLInputElement | null>(null);

  // Reset form whenever the modal opens.
  useEffect(() => {
    if (open) {
      setAvatar(user.avatar);
      setFullName(user.fullName);
      setUsername(user.username);
      setBio(user.bio);
      setThana(user.thana);
      setErrors({});
    }
  }, [open, user]);

  const handleFile = (file: File | null) => {
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === "string") setAvatar(reader.result);
    };
    reader.readAsDataURL(file);
  };

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    const next: Record<string, string> = {};
    if (!fullName.trim()) next.fullName = "Please enter your full name.";
    if (!/^[a-zA-Z0-9_.]{3,20}$/.test(username))
      next.username =
        "3–20 characters, letters, numbers, underscore or dot only.";
    if (bio.length > 280) next.bio = "Bio must be 280 characters or fewer.";
    setErrors(next);
    if (Object.keys(next).length) return;

    onSave({
      avatar,
      fullName: fullName.trim(),
      username: username.trim(),
      bio: bio.trim(),
      thana,
    });
    onClose();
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
            className="btn btn-secondary"
          >
            Cancel
          </button>
          <button
            type="button"
            onClick={(e) => submit(e as unknown as React.FormEvent)}
            className="btn btn-primary"
          >
            Save changes
          </button>
        </>
      }
    >
      <form onSubmit={submit} className="space-y-6">
        {/* Avatar */}
        <div className="flex items-center gap-5">
          <div className="h-24 w-24 overflow-hidden rounded-full border border-[color:var(--color-card)] bg-[color:var(--color-secondary)] shrink-0">
            {avatar ? (
              // eslint-disable-next-line @next/next/no-img-element
              <img
                src={avatar}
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
              accept="image/*"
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
            {avatar && (
              <button
                type="button"
                onClick={() => setAvatar("")}
                className="ml-2 t-small text-[color:var(--color-text-secondary)] hover:text-red-600 transition-colors"
              >
                Remove
              </button>
            )}
            <p className="t-small mt-2 text-[color:var(--color-text-secondary)]">
              JPG or PNG, square works best.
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

        {/* Username */}
        <Field
          label="Username"
          hint="This is your @handle — readers will find you by it."
          error={errors.username}
          input={
            <div
              className={`flex items-center rounded-xl border bg-[color:var(--color-background)] focus-within:ring-2 focus-within:ring-[color:var(--color-accent)]/60 focus-within:border-transparent ${
                errors.username
                  ? "border-red-400"
                  : "border-[color:var(--color-card)]"
              }`}
            >
              <span className="pl-3 text-[color:var(--color-text-secondary)] t-body">
                @
              </span>
              <input
                type="text"
                value={username}
                onChange={(e) => setUsername(e.target.value)}
                className="flex-1 px-2 py-3 t-body bg-transparent focus:outline-none"
              />
            </div>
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

        {/* Thana */}
        <Field
          label="Nearest thana"
          hint="Used to connect you with readers nearby in Chattogram."
          input={
            <select
              value={thana}
              onChange={(e) =>
                setThana(e.target.value as AuthUser["thana"])
              }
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
              maxLength={320}
              placeholder="Tell other readers a little about yourself."
              className={inputCls(!!errors.bio) + " resize-none"}
            />
          }
        />
      </form>
    </Modal>
  );
}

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
    invalid
      ? "border-red-400"
      : "border-[color:var(--color-card)]"
  }`;
}