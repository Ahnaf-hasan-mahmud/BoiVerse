import Link from "next/link";

/**
 * Lightweight placeholder used on every not-yet-built /app route.
 * Mirrors the brand card aesthetic so the shell feels complete.
 */
export default function ComingSoon({
  title,
  blurb,
}: {
  title: string;
  blurb: string;
}) {
  return (
    <div className="mx-auto w-full max-w-2xl">
      <div className="paper-card p-8 sm:p-10">
        <span className="inline-flex items-center gap-2 rounded-full bg-[color:var(--color-secondary)] px-3 py-1 t-small text-[color:var(--color-text-secondary)]">
          <span className="h-1.5 w-1.5 rounded-full bg-[color:var(--color-accent)]" />
          Coming soon
        </span>
        <h1 className="t-section mt-4 text-[color:var(--color-primary)]">
          {title}
        </h1>
        <p className="t-body mt-3 text-[color:var(--color-text-secondary)] text-pretty">
          {blurb}
        </p>
        <div className="mt-6 flex flex-wrap gap-3">
          <Link href="/app/profile" className="btn btn-primary">
            Back to profile
          </Link>
          <Link href="/app/library" className="btn btn-secondary">
            Open library
          </Link>
        </div>
      </div>
    </div>
  );
}