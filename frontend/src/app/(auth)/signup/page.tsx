// app/(auth)/signup/page.tsx
// Step 1 of registration: collect email + password, then pass to /onboarding.
// The actual API call (POST /api/auth/register) happens in onboarding/page.tsx.
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/authStore";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function SignupPage() {
  const router = useRouter();
  const { setPendingAuth, isAuthenticated, isLoading } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [show, setShow] = useState(false);
  const [errors, setErrors] = useState<{
    email?: string;
    password?: string;
    confirm?: string;
  }>({});

  // Redirect if already authenticated.
  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      router.replace("/app/profile");
    }
  }, [isAuthenticated, isLoading, router]);

  function validate() {
    const e: typeof errors = {};
    if (!email) e.email = "Email is required.";
    else if (!EMAIL_RE.test(email)) e.email = "Enter a valid email address.";

    if (!password) e.password = "Password is required.";
    else if (password.length < 8) e.password = "Use at least 8 characters.";
    else if (!/[A-Za-z]/.test(password) || !/[0-9]/.test(password))
      e.password = "Mix letters and numbers for a stronger password.";

    if (confirm !== password) e.confirm = "Passwords don't match.";
    return e;
  }

  function onSubmit(ev: React.FormEvent) {
    ev.preventDefault();
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) return;

    // Hand off to onboarding, which calls POST /api/auth/register.
    setPendingAuth(email.trim().toLowerCase(), password);
    router.push("/onboarding");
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
      <h1 className="font-display text-3xl font-semibold text-[color:var(--color-primary)] leading-tight">
        Create your account
      </h1>
      <p className="mt-2 t-body text-[color:var(--color-text-secondary)]">
        One quiet step to start your shelf. You&apos;ll add your profile next.
      </p>

      <form onSubmit={onSubmit} noValidate className="mt-7 space-y-6">
        {/* Email */}
        <Field label="Email" htmlFor="signup-email" error={errors.email}>
          <input
            id="signup-email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(ev) => setEmail(ev.target.value)}
            placeholder="you@example.com"
            className="input"
            aria-invalid={!!errors.email}
          />
        </Field>

        {/* Password */}
        <Field
          label="Password"
          htmlFor="signup-password"
          error={errors.password}
        >
          <div className="relative">
            <input
              id="signup-password"
              type={show ? "text" : "password"}
              autoComplete="new-password"
              value={password}
              onChange={(ev) => setPassword(ev.target.value)}
              placeholder="At least 8 characters"
              className="input pr-11"
              aria-invalid={!!errors.password}
            />
            <button
              type="button"
              onClick={() => setShow((s) => !s)}
              aria-label={show ? "Hide password" : "Show password"}
              aria-pressed={show}
              className="absolute inset-y-0 right-0 flex items-center justify-center w-10 text-[color:var(--color-text-secondary)] hover:text-[color:var(--color-primary)] transition rounded-r-xl"
            >
              {show ? <EyeOffIcon /> : <EyeIcon />}
            </button>
          </div>
        </Field>

        {/* Confirm */}
        <Field
          label="Confirm password"
          htmlFor="signup-confirm"
          error={errors.confirm}
        >
          <div className="relative">
            <input
              id="signup-confirm"
              type={show ? "text" : "password"}
              autoComplete="new-password"
              value={confirm}
              onChange={(ev) => setConfirm(ev.target.value)}
              placeholder="Type it again"
              className="input pr-11"
              aria-invalid={!!errors.confirm}
            />
            <button
              type="button"
              onClick={() => setShow((s) => !s)}
              aria-label={show ? "Hide password" : "Show password"}
              aria-pressed={show}
              className="absolute inset-y-0 right-0 flex items-center justify-center w-10 text-[color:var(--color-text-secondary)] hover:text-[color:var(--color-primary)] transition rounded-r-xl"
            >
              {show ? <EyeOffIcon /> : <EyeIcon />}
            </button>
          </div>
        </Field>

        <button type="submit" className="btn btn-primary w-full !py-3">
          Continue
        </button>

        <p className="text-center t-small text-[color:var(--color-text-secondary)]">
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-semibold text-[color:var(--color-primary)] hover:underline"
          >
            Log in
          </Link>
        </p>
      </form>
    </section>
  );
}

// ─── Sub-components ──────────────────────────────────────────────────────────

function Field({
  label,
  htmlFor,
  error,
  children,
}: {
  label: string;
  htmlFor: string;
  error?: string;
  children: React.ReactNode;
}) {
  return (
    <div>
      <div className="flex items-center justify-between mb-1.5">
        <label
          htmlFor={htmlFor}
          className="t-small font-medium text-[color:var(--color-text-primary)]"
        >
          {label}
        </label>
      </div>
      {children}
      {error && (
        <p className="mt-1.5 t-small text-red-600" role="alert">
          {error}
        </p>
      )}
    </div>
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

function EyeIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width="18"
      height="18"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7S2 12 2 12Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

function EyeOffIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      viewBox="0 0 24 24"
      width="18"
      height="18"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      <path d="m3 3 18 18" />
      <path d="M10.6 6.2A10.7 10.7 0 0 1 12 6c6.5 0 10 6 10 6a13.2 13.2 0 0 1-3.2 4.3" />
      <path d="M6.6 6.6A13.3 13.3 0 0 0 2 12s3.5 6 10 6a10.7 10.7 0 0 0 4.6-1" />
      <path d="M9.9 9.9a3 3 0 0 0 4.2 4.2" />
    </svg>
  );
}
