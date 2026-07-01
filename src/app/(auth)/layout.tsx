// app/(auth)/layout.tsx
// Minimal centered shell for signup / login / onboarding — no sidebar,
// no topbar, just the brand header above a soft card on a paper background.
import Link from "next/link";

export default function AuthLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <div className="min-h-[100dvh] flex flex-col">
      {/* Brand strip */}
      <header className="px-6 sm:px-10 pt-8 pb-2">
        <Link
          href="/"
          aria-label="BoiVerse home"
          className="inline-flex items-center gap-3"
        >
          <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[color:var(--color-primary)] text-[color:var(--color-background)] shadow-[var(--shadow-soft)]">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              viewBox="0 0 32 32"
              width="22"
              height="22"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
              strokeLinecap="round"
              strokeLinejoin="round"
              aria-hidden
            >
              <path d="M9 4h11a3 3 0 0 1 3 3v18a3 3 0 0 0-3-3H9Z" />
              <path d="M9 4v18" />
              <path d="M13 9h6" />
              <path d="M13 13h5" />
            </svg>
          </span>
          <span className="font-display text-2xl font-semibold tracking-tight text-[color:var(--color-primary)]">
            BoiVerse
          </span>
        </Link>
      </header>

      {/* Page content card */}
      <main className="flex-1 grid place-items-center px-6 sm:px-10 py-10">
        <div className="mx-auto w-full max-w-md">{children}</div>
      </main>

      {/* Footer line */}
      <footer className="px-6 sm:px-10 pb-6 text-center t-small text-[color:var(--color-text-secondary)]">
        A quiet place for Chattogram&apos;s readers.
      </footer>
    </div>
  );
}
