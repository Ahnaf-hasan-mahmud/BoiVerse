// app/(auth)/login/page.tsx
// Returning reader: email + password, drops you into /app/profile.
"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/authStore";
import { apiFetch } from "@/lib/api";
import type { ApiLoginUser } from "@/lib/authStore";

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type LoginErrors = {
  email?: string;
  password?: string;
  form?: string;
};

export default function LoginPage() {
  const router = useRouter();
  const { isAuthenticated, isLoading, signIn } = useAuth();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [show, setShow] = useState(false);
  const [errors, setErrors] = useState<LoginErrors>({});
  const [submitting, setSubmitting] = useState(false);

  // Abort in-flight requests on unmount.
  const abortRef = useRef<AbortController | null>(null);
  useEffect(() => {
    return () => {
      abortRef.current?.abort();
    };
  }, []);

  // Redirect if already authenticated.
  useEffect(() => {
    if (!isLoading && isAuthenticated) {
      router.replace("/app/profile");
    }
  }, [isAuthenticated, isLoading, router]);

  const validate = useCallback((): LoginErrors => {
    const e: LoginErrors = {};
    const trimmed = email.trim();
    if (!trimmed) e.email = "Email is required.";
    else if (!EMAIL_RE.test(trimmed)) e.email = "Enter a valid email address.";
    if (!password) e.password = "Enter your password.";
    else if (password.length < 6)
      e.password = "Password must be at least 6 characters.";
    return e;
  }, [email, password]);

  const handleEmailChange = useCallback(
    (ev: React.ChangeEvent<HTMLInputElement>) => {
      setEmail(ev.target.value);
      setErrors((prev) => {
        if (!prev.email) return prev;
        const { email: _, ...rest } = prev;
        return rest;
      });
    },
    []
  );

  const handlePasswordChange = useCallback(
    (ev: React.ChangeEvent<HTMLInputElement>) => {
      setPassword(ev.target.value);
      setErrors((prev) => {
        if (!prev.password) return prev;
        const { password: _, ...rest } = prev;
        return rest;
      });
    },
    []
  );

  async function onSubmit(ev: React.FormEvent) {
    ev.preventDefault();
    const e = validate();
    setErrors(e);
    if (Object.keys(e).length) return;

    setSubmitting(true);
    setErrors({});

    abortRef.current?.abort();
    const controller = new AbortController();
    abortRef.current = controller;

    try {
      const { ok, status, body } = await apiFetch<{ token: string; user: ApiLoginUser }>(
        "/api/auth/login",
        {
          method: "POST",
          json: { email: email.trim().toLowerCase(), password },
          signal: controller.signal,
        }
      );

      if (!ok) {
        if (status === 401) {
          setErrors({ form: body.message ?? "Invalid email or password." });
        } else if (status === 400) {
          setErrors({ form: body.message ?? "Please check your input." });
        } else {
          setErrors({ form: "Something went wrong. Please try again." });
        }
        return;
      }

      // body.data is { token, user }
      if (body.data) {
        signIn(body.data.token, body.data.user);
        router.push("/app/profile");
      }
    } catch (err: unknown) {
      if (err instanceof DOMException && err.name === "AbortError") return;
      setErrors({ form: "Unable to reach the server. Check your connection." });
    } finally {
      if (abortRef.current === controller) {
        setSubmitting(false);
      }
    }
  }

  // Show nothing while the initial auth check is in progress.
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
            onChange={handleEmailChange}
            placeholder="you@example.com"
            className="input"
            aria-invalid={!!errors.email}
            aria-describedby={errors.email ? "login-email-err" : undefined}
            disabled={submitting}
          />
        </Field>

        <div>
          <Field
            label="Password"
            htmlFor="login-password"
            error={errors.password}
          >
            <div className="relative">
              <input
                id="login-password"
                type={show ? "text" : "password"}
                autoComplete="current-password"
                value={password}
                onChange={handlePasswordChange}
                placeholder="••••••••"
                className="input pr-11"
                aria-invalid={!!errors.password}
                aria-describedby={
                  errors.password ? "login-password-err" : undefined
                }
                disabled={submitting}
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
        </div>

        {errors.form && (
          <p className="t-small text-red-600" role="alert">
            {errors.form}
          </p>
        )}

        <button
          type="submit"
          disabled={submitting}
          aria-busy={submitting}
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

// ─── Shared sub-components ──────────────────────────────────────────────────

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
  const errorId = `${htmlFor}-err`;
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
        <p id={errorId} className="mt-1.5 t-small text-red-600" role="alert">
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
      <circle
        className="opacity-25"
        cx="12"
        cy="12"
        r="10"
        stroke="currentColor"
        strokeWidth="4"
      />
      <path
        className="opacity-75"
        fill="currentColor"
        d="M4 12a8 8 0 018-8v8H4z"
      />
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
