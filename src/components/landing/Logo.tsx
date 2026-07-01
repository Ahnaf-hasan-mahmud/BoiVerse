import Link from "next/link";

type LogoProps = {
  /** When true, the wordmark "BOIVERSE" is rendered next to the icon. */
  showWordmark?: boolean;
  /** Rendered icon height in pixels. */
  size?: number;
  /** Tint applied to the entire mark + wordmark. Defaults to brand navy. */
  color?: string;
  className?: string;
};

/**
 * BoiVerse logo.
 *
 * Two glyphs side-by-side: an open book forming a "B" on the left,
 * and a connected-node graph forming a "V" on the right.
 * The mark is rendered as a single inline SVG so it inherits color,
 * stays crisp at any size, and ships zero binary assets.
 */
export function Logo({
  showWordmark = true,
  size = 40,
  color = "var(--color-primary)",
  className = "",
}: LogoProps) {
  // Wordmark scales with the icon so the lockup stays balanced.
  const wordmarkPx = Math.max(20, Math.round(size * 1.05));

  return (
    <Link
      href="/"
      aria-label="BoiVerse home"
      className={`inline-flex items-center gap-3 ${className}`}
    >
      <svg
        xmlns="http://www.w3.org/2000/svg"
        viewBox="0 0 240 240"
        height={size}
        width={size}
        fill="none"
        aria-hidden="true"
        role="img"
        style={{ color }}
      >
        {/* ---- Book "B" (left) ---- */}
        {/* Left cover */}
        <path
          d="M44 56 L44 188 L96 200 L96 68 Z"
          fill="currentColor"
        />
        {/* Right cover */}
        <path
          d="M96 68 L96 200 C120 196 132 184 132 168 C132 154 122 142 108 138
             C118 134 126 124 126 112 C126 96 114 84 96 80 Z"
          fill="currentColor"
        />
        {/* Page slits along the spine */}
        <path
          d="M62 84 L88 90 L88 94 L62 88 Z"
          fill="#FCFAF5"
        />
        <path
          d="M64 92 L88 98 L88 102 L64 96 Z"
          fill="#FCFAF5"
        />
        <path
          d="M66 100 L88 106 L88 110 L66 104 Z"
          fill="#FCFAF5"
        />
        <path
          d="M68 108 L88 114 L88 118 L68 112 Z"
          fill="#FCFAF5"
        />
        {/* Center seam highlight */}
        <line
          x1="96"
          y1="68"
          x2="96"
          y2="200"
          stroke="#FCFAF5"
          strokeWidth="1.5"
          opacity="0.5"
        />

        {/* ---- Connected-node "V" (right) ---- */}
        {/* Edges (drawn first so nodes sit on top) */}
        <line
          x1="150"
          y1="80"
          x2="196"
          y2="200"
          stroke="currentColor"
          strokeWidth="9"
          strokeLinecap="round"
        />
        <line
          x1="220"
          y1="80"
          x2="196"
          y2="200"
          stroke="currentColor"
          strokeWidth="9"
          strokeLinecap="round"
        />
        {/* Top connecting tick */}
        <line
          x1="150"
          y1="80"
          x2="220"
          y2="80"
          stroke="currentColor"
          strokeWidth="6"
          strokeLinecap="round"
          opacity="0.85"
        />
        {/* Nodes */}
        <circle cx="150" cy="80" r="14" fill="currentColor" />
        <circle cx="220" cy="80" r="14" fill="currentColor" />
        <circle cx="196" cy="200" r="14" fill="currentColor" />
      </svg>

      {showWordmark && (
        <span
          className="font-display font-bold tracking-[0.04em]"
          style={{ color, fontSize: wordmarkPx, lineHeight: 1 }}
        >
          BOIVERSE
        </span>
      )}
    </Link>
  );
}

export default Logo;
