const STEPS = [
  {
    n: "1",
    title: "Create Account",
    body: "Sign up with just your email and a password.",
  },
  {
    n: "2",
    title: "Complete Profile",
    body: "Add your username, a photo, a short bio, and your nearest thana.",
  },
  {
    n: "3",
    title: "Add Your Books",
    body: "Search and add the physical books you currently own.",
  },
  {
    n: "4",
    title: "Explore Your Personal Library",
    body: "Browse, revisit, and enjoy your own quiet digital shelf.",
  },
];

export default function HowItWorks() {
  return (
    <section
      id="how-it-works"
      className="bg-[color:var(--color-background)] py-20 sm:py-28"
      aria-label="How BoiVerse works"
    >
      <div className="mx-auto max-w-5xl px-5 sm:px-8">
        <header className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[color:var(--color-accent)]">
            How It Works
          </p>
          <h2 className="t-section mt-3 text-[color:var(--color-primary)] text-balance">
            Four small steps. One quiet library.
          </h2>
        </header>

        <ol className="relative mt-14">
          {/* Vertical line */}
          <span
            aria-hidden
            className="absolute left-6 sm:left-8 top-2 bottom-2 w-px"
            style={{ backgroundColor: "var(--color-primary)", opacity: 0.15 }}
          />

          {STEPS.map((s, idx) => (
            <li key={s.n} className="relative pl-16 sm:pl-24 pb-10 last:pb-0">
              {/* Number badge */}
              <span
                className="absolute left-0 top-0 flex h-12 w-12 sm:h-16 sm:w-16 items-center justify-center rounded-full font-display text-xl sm:text-2xl font-semibold shadow-[0_6px_20px_-6px_rgba(196,154,58,0.55)]"
                style={{
                  backgroundColor: "var(--color-primary)",
                  color: "var(--color-accent)",
                }}
              >
                {s.n}
              </span>

              <div className="paper-card p-6 sm:p-7">
                <div className="flex items-center gap-3">
                  <h3 className="t-card text-[color:var(--color-primary)]">
                    {s.title}
                  </h3>
                  {idx < STEPS.length - 1 && (
                    <span
                      aria-hidden
                      className="hidden sm:block text-xl"
                      style={{ color: "var(--color-accent)" }}
                    >
                      ↓
                    </span>
                  )}
                </div>
                <p className="t-body mt-2 text-[color:var(--color-text-secondary)]">
                  {s.body}
                </p>
              </div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}