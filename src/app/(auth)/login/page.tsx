// app/login/page.tsx
// Returning reader: email + password, drops you straight into /app/profile.
"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/authStore";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export default function LoginPage() {
  const router = useRouter();
  const { signedIn, setPendingEmail } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [errors, setErrors] = useState<{
    email?: string;
    password?: string;
    form?: string;
  }>({});
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (signedIn) router.replace("/app/profile");
  }, [signedIn, router]);

  function validate() {
    const e: typeof errors = {};
    if (!email) e.email = "Email is required.";
    else if (!EMAIL_RE.test(email)) e.email = "Enter a valid email address.";
    if (!password) e.password = "Enter your password.";
    return e;
  }

  function onSubmit(ev: React.FormEvent) {
    ev.preventDefault();
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) return;
    setSubmitting(true);
    // Front-end prototype: any non-empty creds "succeeds".
    setTimeout(() => {
      router.push("/app/profile");
    }, 350);
  }

  return (
    <section className="rounded-3xl bg-[color:var(--color-card)] shadow-[var(--shadow-soft)] border border-[color:var(--color-border)] p-7 sm:p-9">
      <h1 className="font-display text-3xl font-semibold text-[color:var(--color-primary)] leading-tight">
        Welcome back
      </h1>
      <p className="mt-2 t-body text-[color:var(--color-text-secondary)]">
        Sign in to step back into your shelf.
      </p>

      <form onSubmit={onSubmit} noValidate className="mt-7 space-y-6">
        <Field label="Email" htmlFor="login-email" error={errors.email}>
          <input
            id="login-email"
            type="email"
            autoComplete="email"
            value={email}
            onChange={(ev) => setEmail(ev.target.value)}
            placeholder="you@example.com"
            className="input"
            aria-invalid={!!errors.email}
          />
        </Field>

        <div>
          <Field label="Password" htmlFor="login-password" error={errors.password}>
            <div className="relative">
              <input
                id="login-password"
                type={show ? "text" : "password"}
                autoComplete="current-password"
                value={password}
                onChange={(ev) => setPassword(ev.target.value)}
                placeholder="••••••••"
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
          <div className="mt-2 flex justify-end">
            <Link
              href="/login"
              className="t-small text-[color:var(--color-text-secondary)] hover:text-[color:var(--color-primary)] transition"
            >
              Forgot password?
            </Link>
          </div>
        </div>

        {errors.form && (
          <p className="t-small text-red-600" role="alert">
            {errors.form}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          className="btn btn-primary w-full !py-3"
        >
          {submitting ? "Logging you in…" : "Log in"}
        </button>

        <p className="text-center t-small text-[color:var(--color-text-secondary)]">
          New to BoiVerse?{" "}
          <Link
            href="/signup"
            className="font-semibold text-[color:var(--color-primary)] hover:underline"
          >
            Create an account
          </Link>
        </p>
      </form>
    </section>
  );
}

function Field({
  label,
  htmlFor,
  error,
  right,
  children,
}: {
  label: string;
  htmlFor: string;
  error?: string;
  right?: React.ReactNode;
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
        {right}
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
