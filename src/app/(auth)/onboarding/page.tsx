// app/onboarding/page.tsx
// Two-step wizard:
//   1. Avatar + Full Name + Username
//   2. Thana + Bio
// On finish, calls completeOnboarding(...) and routes to /app/profile.
"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/authStore";
import { CHATTOGRAM_THANAS, Thana } from "@/lib/thanas";
import DefaultAvatar from "@/components/profile/Avatar";

const MAX_BIO = 280;
const USERNAME_RE = /^[a-z0-9_]{3,20}$/;

export default function OnboardingPage() {
  const router = useRouter();
  const { pendingEmail, completeOnboarding } = useAuth();

  const [step, setStep] = useState<0 | 1>(0);

  // Step 1 fields
  const [avatar, setAvatar] = useState<string | null>(null);
  const [fullName, setFullName] = useState("");
  const [username, setUsername] = useState("");

  // Step 2 fields
  const [thana, setThana] = useState<Thana>("Pahartali");
  const [bio, setBio] = useState("");

  const fileRef = useRef<HTMLInputElement | null>(null);

  // Bounce to /signup if no email was set.
  useEffect(() => {
    if (pendingEmail === null) {
      router.replace("/signup");
    }
  }, [pendingEmail, router]);

  function pickAvatar() {
    fileRef.current?.click();
  }

  function onAvatarFile(ev: React.ChangeEvent<HTMLInputElement>) {
    const f = ev.target.files?.[0];
    if (!f) return;
    const reader = new FileReader();
    reader.onload = () => setAvatar(reader.result as string);
    reader.readAsDataURL(f);
  }

  function validateStep1(): string | null {
    if (!fullName.trim()) return "Please enter your name.";
    if (fullName.trim().length < 2) return "Name is a bit too short.";
    const u = username.trim().toLowerCase();
    if (!u) return "Pick a username.";
    if (!USERNAME_RE.test(u))
      return "Use 3–20 chars: a–z, 0–9, and underscores only.";
    return null;
  }

  function next() {
    const err = validateStep1();
    if (err) {
      alert(err);
      return;
    }
    setStep(1);
  }

  function finish() {
    if (!fullName.trim()) return;
    const u = username.trim().toLowerCase();
    completeOnboarding({
      avatar: avatar ?? "",
      fullName: fullName.trim(),
      username: u,
      thana,
      bio: bio.trim(),
    });
    router.push("/app/profile");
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
              {avatar ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={avatar}
                  alt="Your avatar"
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
                accept="image/*"
                onChange={onAvatarFile}
                className="hidden"
              />
            </div>
          </div>

          {/* Name + username */}
          <div className="mt-7 space-y-5">
            <div>
              <label
                htmlFor="fullName"
                className="t-small font-medium text-[color:var(--color-text-primary)] block mb-1.5"
              >
                Full name
              </label>
              <input
                id="fullName"
                type="text"
                value={fullName}
                onChange={(ev) => setFullName(ev.target.value)}
                placeholder="e.g. Tahmid Rahman"
                className="input"
              />
            </div>

            <div>
              <label
                htmlFor="username"
                className="t-small font-medium text-[color:var(--color-text-primary)] block mb-1.5"
              >
                Username
              </label>
              <div className="relative">
                <span className="absolute left-3 top-1/2 -translate-y-1/2 text-[color:var(--color-text-secondary)]">
                  @
                </span>
                <input
                  id="username"
                  type="text"
                  value={username}
                  onChange={(ev) =>
                    setUsername(ev.target.value.toLowerCase().replace(/\s+/g, ""))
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
                htmlFor="thana"
                className="t-small font-medium text-[color:var(--color-text-primary)] block mb-1.5"
              >
                Thana
              </label>
              <select
                id="thana"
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
                Only locations in Chattogram are allowed.
              </p>
            </div>

            <div>
              <div className="flex items-center justify-between mb-1.5">
                <label
                  htmlFor="bio"
                  className="t-small font-medium text-[color:var(--color-text-primary)]"
                >
                  Short bio
                </label>
                <span className="t-small text-[color:var(--color-text-secondary)]">
                  {bio.length}/{MAX_BIO}
                </span>
              </div>
              <textarea
                id="bio"
                value={bio}
                onChange={(ev) => setBio(ev.target.value.slice(0, MAX_BIO))}
                rows={4}
                placeholder="A line or two about the kind of books you love."
                className="input resize-none"
              />
            </div>
          </div>

          <div className="mt-8 flex justify-between">
            <button
              type="button"
              onClick={() => setStep(0)}
              className="btn btn-ghost !py-2.5 !px-5"
            >
              Back
            </button>
            <button
              type="button"
              onClick={finish}
              className="btn btn-primary !py-2.5 !px-6"
            >
              Finish setup
            </button>
          </div>
        </>
      )}
    </section>
  );
}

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
