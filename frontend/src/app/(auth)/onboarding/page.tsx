// app/(auth)/onboarding/page.tsx
// Step 2 of registration: collect full_name, username, location, bio, optional avatar.
// On "Finish setup", calls POST /api/auth/register, then PUT /api/users/profile
// for the extra profile fields, then signs the user in automatically.
"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/authStore";
import type { ApiLoginUser } from "@/lib/authStore";
import { CHATTOGRAM_THANAS } from "@/lib/thanas";
import type { Thana } from "@/lib/thanas";
import { apiFetch } from "@/lib/api";
import DefaultAvatar from "@/components/profile/Avatar";

const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000";
const MAX_BIO = 280;
const USERNAME_RE = /^[a-z0-9_]{3,20}$/;

export default function OnboardingPage() {
  const router = useRouter();
  const { pendingEmail, pendingPassword, isAuthenticated, isLoading, signIn } =
    useAuth();

  const [step, setStep] = useState<0 | 1>(0);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  // Step 1 fields
  const [avatarPreview, setAvatarPreview] = useState<string | null>(null);
  const [avatarFile, setAvatarFile] = useState<File | null>(null);
  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");

  // Step 2 fields
  const [thana, setThana] = useState<Thana>("Pahartali");
  const [bio, setBio] = useState("");

  const fileRef = useRef<HTMLInputElement | null>(null);

  // Guard: bounce back to /signup if no credentials are pending.
  useEffect(() => {
    if (!isLoading && !pendingEmail) {
      router.replace("/signup");
    }
  }, [isLoading, pendingEmail, router]);

  // Guard: if already authenticated, redirect to app.
  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      router.replace("/app/profile");
    }
  }, [isLoading, isAuthenticated, router]);

  function pickAvatar() {
    fileRef.current?.click();
  }

  function onAvatarFile(ev: React.ChangeEvent<HTMLInputElement>) {
    const f = ev.target.files?.[0];
    if (!f) return;
    setAvatarFile(f);
    const reader = new FileReader();
    reader.onload = () => setAvatarPreview(reader.result as string);
    reader.readAsDataURL(f);
  }

  function validateStep1(): string | null {
    if (!fullName.trim()) return "Please enter your full name.";
    if (fullName.trim().length < 2) return "Name is a bit too short.";
    const u = username.trim().toLowerCase();
    if (!u) return "Pick a username.";
    if (!USERNAME_RE.test(u))
      return "Use 3–20 chars: a–z, 0–9, and underscores only.";
    return null;
  }

  function next() {
    setError(null);
    const err = validateStep1();
    if (err) {
      setError(err);
      return;
    }
    setStep(1);
  }

  async function finish() {
    if (submitting) return;
    setError(null);
    setSubmitting(true);

    const u = username.trim().toLowerCase();

    try {
      // ── 1. Register the user ────────────────────────────────────────────
      const { ok, body: regBody } = await apiFetch("/api/auth/register", {
        method: "POST",
        json: {
          email: pendingEmail,
          password: pendingPassword,
          full_name: fullName.trim(),
          username: u,
        },
      });

      if (!ok) {
        // Surface backend validation errors to the user.
        const msg =
          Array.isArray(regBody.error) && regBody.error.length > 0
            ? regBody.error[0].msg
            : regBody.message || "Registration failed.";
        throw new Error(msg);
      }

      const { token, user } = regBody.data as {
        token: string;
        user: ApiLoginUser;
      };

      // ── 2. Sign in first so apiFetch gets the token ────────────────────
      signIn(token, user);

      // ── 3. Optionally update location, bio, and avatar ─────────────────
      try {
        const formData = new FormData();
        formData.append("location", thana);
        if (bio.trim()) formData.append("bio", bio.trim());
        if (avatarFile) formData.append("profile_picture", avatarFile);

        await apiFetch("/api/users/profile", {
          method: "PUT",
          body: formData,
        });
      } catch {
        // non-fatal
      }

      // ── 4. Navigate ─────────────────────────────────────────────────────
      router.push("/app/profile");
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : "Something went wrong.";
      setError(message);
      setSubmitting(false);
    }
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-20">
        <Spinner />
      </div>
    );
  }

  return (
    <section className="rounded-3xl bg-[color:var(--color-card)] shadow-[var(--shadow-soft)] border border-[color:var(--color-border)] p-7 sm:p-9">
      {/* Progress dots */}
      <div className="flex items-center gap-2 mb-6" aria-label="Progress">
        <Dot active={step === 0} />
        <span
          className="block h-px w-8 bg-[color:var(--color-border)]"
          aria-hidden
        />
        <Dot active={step === 1} />
      </div>

      {step === 0 ? (
        <>
          <h1 className="font-display text-3xl font-semibold text-[color:var(--color-primary)] leading-tight">
            Tell us about you
          </h1>
          <p className="mt-2 t-body text-[color:var(--color-text-secondary)]">
            How should other readers see you on BoiVerse?
          </p>

          {/* Avatar */}
          <div className="mt-7 flex items-center gap-5">
            <div className="h-20 w-20 rounded-full border-4 border-[color:var(--color-background)] bg-[color:var(--color-secondary)] overflow-hidden shadow-[var(--shadow-soft)]">
              {avatarPreview ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={avatarPreview}
                  alt="Your avatar preview"
                  className="h-full w-full object-cover"
                />
              ) : (
                <DefaultAvatar size={80} />
              )}
            </div>
            <div>
              <button
                type="button"
                onClick={pickAvatar}
                className="btn btn-secondary !py-2 !px-4"
              >
                Upload photo
              </button>
              <p className="mt-1 t-small text-[color:var(--color-text-secondary)]">
                Optional. Square image works best.
              </p>
              <input
                ref={fileRef}
                type="file"
                accept="image/jpeg,image/png,image/jpg,image/webp"
                onChange={onAvatarFile}
                className="hidden"
              />
            </div>
          </div>

          {/* Full name + username */}
          <div className="mt-7 space-y-5">
            <div>
              <label
                htmlFor="onboarding-fullName"
                className="t-small font-medium text-[color:var(--color-text-primary)] block mb-1.5"
              >
                Full name
              </label>
              <input
                id="onboarding-fullName"
                type="text"
                autoComplete="name"
                value={fullName}
                onChange={(ev) => setFullName(ev.target.value)}
                placeholder="e.g. Tahmid Rahman"
                className="input"
              />
            </div>

            <div>
              <label
                htmlFor="onboarding-username"
                className="t-small font-medium text-[color:var(--color-text-primary)] block mb-1.5"
              >
                Username
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[color:var(--color-text-secondary)]">
                  @
                </span>
                <input
                  id="onboarding-username"
                  type="text"
                  autoComplete="username"
                  value={username}
                  onChange={(ev) =>
                    setUsername(
                      ev.target.value.toLowerCase().replace(/\s+/g, "")
                    )
                  }
                  placeholder="tahmid"
                  className="input pl-8"
                  maxLength={20}
                />
              </div>
              <p className="mt-1 t-small text-[color:var(--color-text-secondary)]">
                Letters, numbers, and underscores. 3–20 characters.
              </p>
            </div>
          </div>

          {error && (
            <p className="mt-4 t-small text-red-600" role="alert">
              {error}
            </p>
          )}

          <div className="mt-8 flex justify-end">
            <button
              type="button"
              onClick={next}
              className="btn btn-primary !py-2.5 !px-6"
            >
              Continue
            </button>
          </div>
        </>
      ) : (
        <>
          <h1 className="font-display text-3xl font-semibold text-[color:var(--color-primary)] leading-tight">
            Where are you based?
          </h1>
          <p className="mt-2 t-body text-[color:var(--color-text-secondary)]">
            Pick your nearest thana — it helps us route book requests sensibly.
          </p>

          <div className="mt-7 space-y-5">
            <div>
              <label
                htmlFor="onboarding-thana"
                className="t-small font-medium text-[color:var(--color-text-primary)] block mb-1.5"
              >
                Thana
              </label>
              <select
                id="onboarding-thana"
                value={thana}
                onChange={(ev) => setThana(ev.target.value as Thana)}
                className="input"
              >
                {CHATTOGRAM_THANAS.map((t) => (
                  <option key={t} value={t}>
                    {t}
                  </option>
                ))}
              </select>
              <p className="mt-1 t-small text-[color:var(--color-text-secondary)]">
                Only locations in Chattogram are supported.
              </p>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="onboarding-bio"
                  className="t-small font-medium text-[color:var(--color-text-primary)]"
                >
                  Short bio
                </label>
                <span className="t-small text-[color:var(--color-text-secondary)]">
                  {bio.length}/{MAX_BIO}
                </span>
              </div>
              <textarea
                id="onboarding-bio"
                value={bio}
                onChange={(ev) => setBio(ev.target.value.slice(0, MAX_BIO))}
                rows={4}
                placeholder="A line or two about the kind of books you love."
                className="input resize-none"
              />
            </div>
          </div>

          {error && (
            <p className="mt-4 t-small text-red-600" role="alert">
              {error}
            </p>
          )}

          <div className="mt-8 flex justify-between">
            <button
              type="button"
              onClick={() => { setError(null); setStep(0); }}
              disabled={submitting}
              className="btn btn-ghost !py-2.5 !px-5"
            >
              Back
            </button>
            <button
              type="button"
              onClick={finish}
              disabled={submitting}
              className="btn btn-primary !py-2.5 !px-6"
            >
              {submitting ? "Creating account…" : "Finish setup"}
            </button>
          </div>
        </>
      )}
    </section>
  );
}

// ─── Sub-components ───────────────────────────────────────────────────────────

function Dot({ active }: { active: boolean }) {
  return (
    <span
      className={
        "inline-block h-2.5 w-2.5 rounded-full transition " +
        (active
          ? "bg-[color:var(--color-primary)]"
          : "bg-[color:var(--color-border)]")
      }
      aria-hidden
    />
  );
}

function Spinner() {
  return (
    <svg
      className="animate-spin h-6 w-6 text-[color:var(--color-primary)]"
      xmlns="http://www.w3.org/2000/svg"
      fill="none"
      viewBox="0 0 24 24"
      aria-label="Loading"
    >
      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
    </svg>
  );
}
