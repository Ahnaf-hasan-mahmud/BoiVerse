const FEATURES = [
  {
    title: "Reader Profile",
    body: "Create your own personalized reading profile.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
        <circle cx="12" cy="7" r="4" />
      </svg>
    ),
  },
  {
    title: "Personal Library",
    body: "Keep track of books you physically own.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d="M4 19.5A2.5 2.5 0 0 1 6.5 17H20" />
        <path d="M6.5 2H20v20H6.5A2.5 2.5 0 0 1 4 19.5v-15A2.5 2.5 0 0 1 6.5 2Z" />
      </svg>
    ),
  },
  {
    title: "Beautiful Experience",
    body: "A clean, calm interface inspired by libraries and books.",
    icon: (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
        <path d="M12 2l2.39 6.95H22l-6.18 4.49L18.21 22 12 17.27 5.79 22l2.39-8.56L2 8.95h7.61Z" />
      </svg>
    ),
  },
];

export default function Features() {
  return (
    <section
      id="features"
      className="relative py-20 sm:py-28"
      style={{
        background:
          "linear-gradient(180deg, var(--color-background) 0%, var(--color-secondary) 100%)",
      }}
      aria-label="Features"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <header className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[color:var(--color-accent)]">
            Features
          </p>
          <h2 className="t-section mt-3 text-[color:var(--color-primary)] text-balance">
            Thoughtfully built for the way you read.
          </h2>
          <p className="t-body mt-4 text-[color:var(--color-text-secondary)] text-pretty">
            Everything you need to set up your reading identity and your
            personal library — nothing you don’t.
          </p>
        </header>

        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
          {FEATURES.map((f) => (
            <article
              key={f.title}
              className="paper-card group p-7 sm:p-8 flex flex-col items-start"
            >
              <div
                aria-hidden
                className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[color:var(--color-primary)] text-[color:var(--color-background)] transition-transform duration-300 group-hover:scale-105"
                style={{ color: "var(--color-accent)" }}
              >
                <span className="h-6 w-6 block">{f.icon}</span>
              </div>
              <h3 className="t-card mt-5 text-[color:var(--color-primary)]">
                {f.title}
              </h3>
              <p className="t-body mt-2 text-[color:var(--color-text-secondary)]">
                {f.body}
              </p>

              <span
                className="mt-6 inline-flex items-center gap-1.5 text-sm font-medium"
                style={{ color: "var(--color-accent)" }}
              >
                <span className="h-px w-6 bg-current opacity-60" />
                Coming with the MVP
              </span>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}
