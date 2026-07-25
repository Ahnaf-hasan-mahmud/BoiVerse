import Link from "next/link";
import Logo from "./Logo";

const FOOTER_LINKS = [
  { label: "About", href: "#about" },
  { label: "Contact", href: "mailto:hello@boiverse.app" },
  { label: "Privacy Policy", href: "/privacy" },
  { label: "Terms & Conditions", href: "/terms" },
];

export default function Footer() {
  const year = new Date().getFullYear();
  return (
    <footer
      className="mt-auto border-t"
      style={{
        backgroundColor: "var(--color-secondary)",
        borderColor: "rgba(16, 42, 67, 0.08)",
      }}
    >
      <div className="mx-auto max-w-7xl px-5 sm:px-8 py-12">
        <div className="grid grid-cols-1 gap-10 md:grid-cols-3 md:items-start">
          {/* Brand */}
          <div>
            <Logo size={36} color="var(--color-primary)" />
            <p className="t-small mt-4 text-[color:var(--color-text-secondary)] max-w-xs">
              A modern digital community for readers who love the feel of a
              real library.
            </p>
          </div>

          {/* Links */}
          <nav aria-label="Footer">
            <h3 className="text-xs font-semibold tracking-[0.2em] uppercase text-[color:var(--color-primary)]">
              Explore
            </h3>
            <ul className="mt-4 grid grid-cols-2 gap-y-2 t-small">
              {FOOTER_LINKS.map((l) => (
                <li key={l.label}>
                  <Link
                    href={l.href}
                    className="text-[color:var(--color-text-secondary)] hover:text-[color:var(--color-primary)] transition-colors"
                  >
                    {l.label}
                  </Link>
                </li>
              ))}
            </ul>
          </nav>

          {/* Newsletter / tagline */}
          <div>
            <h3 className="text-xs font-semibold tracking-[0.2em] uppercase text-[color:var(--color-primary)]">
              Stay in the loop
            </h3>
            <p className="t-small mt-4 text-[color:var(--color-text-secondary)]">
              BoiVerse is just getting started. New features will roll out
              quietly, in the spirit of a good library.
            </p>
          </div>
        </div>

        <div className="mt-10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 pt-6 border-t border-[color:var(--color-primary)]/10">
          <p className="text-xs text-[color:var(--color-text-secondary)]">
            © {year} BoiVerse. Crafted with care for readers.
          </p>
          <p className="text-xs text-[color:var(--color-text-secondary)]">
            Made with{" "}
            <span aria-hidden style={{ color: "var(--color-accent)" }}>
              ♥
            </span>{" "}
            for the love of books.
          </p>
        </div>
      </div>
    </footer>
  );
}