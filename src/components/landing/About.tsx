const ITEMS = [
  {
    icon: "📖",
    title: "Build Your Reading Identity",
    body: "Create your personal reader profile and showcase your reading journey.",
  },
  {
    icon: "📚",
    title: "Organize Your Book Collection",
    body: "Maintain a digital library of all the physical books you own.",
  },
  {
    icon: "🌍",
    title: "Join the Community",
    body: "Prepare to connect with fellow readers as BoiVerse grows with future features.",
  },
];

export default function About() {
  return (
    <section
      id="about"
      className="bg-[color:var(--color-background)] py-20 sm:py-28"
      aria-label="About BoiVerse"
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8">
        <header className="mx-auto max-w-2xl text-center">
          <p className="text-xs font-semibold tracking-[0.2em] uppercase text-[color:var(--color-accent)]">
            About BoiVerse
          </p>
          <h2 className="t-section mt-3 text-[color:var(--color-primary)] text-balance">
            A calm space, built for people who love books.
          </h2>
          <p className="t-body mt-4 text-[color:var(--color-text-secondary)] text-pretty">
            BoiVerse blends the warmth of a reading room with the convenience of
            a modern digital library — so your collection finally has a home.
          </p>
        </header>

        <div className="mt-12 grid grid-cols-1 gap-6 md:grid-cols-3">
          {ITEMS.map((item) => (
            <article
              key={item.title}
              className="paper-card p-7 sm:p-8 flex flex-col"
            >
              <div
                aria-hidden
                className="inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[color:var(--color-background)] shadow-inner"
              >
                <span className="text-2xl">{item.icon}</span>
              </div>
              <h3 className="t-card mt-5 text-[color:var(--color-primary)]">
                {item.title}
              </h3>
              <p className="t-body mt-2 text-[color:var(--color-text-secondary)]">
                {item.body}
              </p>
            </article>
          ))}
        </div>
      </div>
    </section>
  );
}