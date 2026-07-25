"use client";

import { useEffect } from "react";

/**
 * Lightweight auto-dismissing toast used to confirm
 * "Profile saved" / "Book added" actions.
 */
export default function Toast({
  message,
  onDismiss,
  duration = 2400,
}: {
  message: string;
  onDismiss: () => void;
  duration?: number;
}) {
  useEffect(() => {
    const t = setTimeout(onDismiss, duration);
    return () => clearTimeout(t);
  }, [duration, onDismiss]);

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-6 left-1/2 z-[60] -translate-x-1/2 flex items-center gap-3 rounded-full bg-[color:var(--color-primary)] px-5 py-3 text-[color:var(--color-background)] shadow-2xl"
    >
      <span className="flex h-5 w-5 items-center justify-center rounded-full bg-[color:var(--color-accent)] text-[color:var(--color-primary)]">
        <svg
          xmlns="http://www.w3.org/2000/svg"
          viewBox="0 0 24 24"
          width="14"
          height="14"
          fill="none"
          stroke="currentColor"
          strokeWidth="2.5"
          strokeLinecap="round"
          strokeLinejoin="round"
          aria-hidden
        >
          <path d="m4 12 5 5L20 6" />
        </svg>
      </span>
      <span className="t-small font-medium">{message}</span>
    </div>
  );
}