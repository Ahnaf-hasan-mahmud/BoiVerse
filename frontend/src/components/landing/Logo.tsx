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
  size = 56,
  color = "var(--color-primary)",
  className = "",
}: LogoProps) {
  // Wordmark scales proportionally to the icon height
  const wordmarkPx = Math.max(16, Math.round(size * 0.45));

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
        {/* Bottom-left block */}
        <path
          d="M 85 175 L 35 150 L 35 110 L 85 130 Z"
          fill="currentColor"
        />
        {/* Top-left block (curved) */}
        <path
          d="M 85 110 L 35 90 C 35 65, 55 65, 85 65 Z"
          fill="currentColor"
        />
        {/* Pages fanning out */}
        <line x1="85" y1="125" x2="35" y2="105" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
        <line x1="85" y1="120" x2="35" y2="100" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
        <line x1="85" y1="115" x2="35" y2="95" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
        
        {/* Bottom-right lobe of the 'B' */}
        <path
          d="M 85 115 C 145 105, 150 165, 85 175 Z"
          fill="currentColor"
        />

        {/* ---- Connected-node "V" (right) ---- */}
        {/* Connection from Spine to Left Node */}
        <line x1="85" y1="90" x2="135" y2="85" stroke="currentColor" strokeWidth="8" strokeLinecap="round" />
        
        {/* V Left Arm */}
        <line x1="135" y1="85" x2="165" y2="155" stroke="currentColor" strokeWidth="8" strokeLinecap="round" />
        
        {/* V Right Arm */}
        <line x1="165" y1="155" x2="195" y2="85" stroke="currentColor" strokeWidth="8" strokeLinecap="round" />
        
        {/* Nodes */}
        <circle cx="135" cy="85" r="12" fill="currentColor" />
        <circle cx="165" cy="155" r="12" fill="currentColor" />
        <circle cx="195" cy="85" r="12" fill="currentColor" />
      </svg>

      {showWordmark && (
        <span
          className="font-display tracking-[0.04em] flex items-center"
          style={{ color, fontSize: wordmarkPx, lineHeight: 1 }}
        >
          <span className="font-extrabold">BOI</span>
          <span className="font-medium opacity-80">VERSE</span>
        </span>
      )}
    </Link>
  );
}

export default Logo;
