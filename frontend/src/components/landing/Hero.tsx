import Link from "next/link";

/**
 * Hero section.
 *
 * Per spec:
 *  - Large heading: "Where Readers Build Their Personal Library."
 *  - Subtitle (3 lines)
 *  - Primary button: Create Account, Secondary button: Login
 *  - Right side: cozy library illustration
 */
export default function Hero() {
  return (
    <section
      id="home"
      className="relative hero-backdrop overflow-hidden"
      aria-label="BoiVerse introduction"
    >
      <div className="mx-auto grid max-w-7xl grid-cols-1 items-center gap-12 px-5 sm:px-8 pt-14 pb-20 lg:grid-cols-2 lg:gap-16 lg:pt-24 lg:pb-28">
        {/* Left: copy + CTAs */}
        <div className="text-center lg:text-left">
          <span className="inline-flex items-center gap-2 rounded-full bg-[color:var(--color-secondary)] px-3 py-1 text-xs font-medium tracking-wide text-[color:var(--color-primary)]/80">
            <span
              className="h-1.5 w-1.5 rounded-full"
              style={{ backgroundColor: "var(--color-accent)" }}
              aria-hidden
            />
            A modern home for book lovers
          </span>

          <h1 className="t-hero mt-6 text-[color:var(--color-primary)] text-balance">
            Where Readers Build{" "}
            <span className="relative inline-block">
              Their Personal
              <span
                className="absolute inset-x-0 bottom-1 -z-10 h-3"
                style={{ backgroundColor: "var(--color-accent)", opacity: 0.35 }}
                aria-hidden
              />
            </span>{" "}
            Library.
          </h1>

          <p className="t-body mt-6 max-w-xl mx-auto lg:mx-0 text-[color:var(--color-text-secondary)] text-pretty">
            Create your reading profile. Organize the books you own.
            Become part of the BoiVerse community.
          </p>

          <div className="mt-9 flex flex-wrap items-center justify-center lg:justify-start gap-3 sm:gap-4">
            <Link href="/signup" className="btn btn-primary">
              Create Account
              <svg
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden
              >
                <line x1="5" y1="12" x2="19" y2="12" />
                <polyline points="12 5 19 12 12 19" />
              </svg>
            </Link>
            <Link href="/login" className="btn btn-secondary">
              Login
            </Link>
          </div>

          {/* Trust strip */}
          <div className="mt-10 flex items-center justify-center lg:justify-start gap-6 t-small text-[color:var(--color-text-secondary)]">
            <div className="flex items-center gap-2">
              <CheckIcon />
              Free to start
            </div>
            <div className="flex items-center gap-2">
              <CheckIcon />
              Built for readers
            </div>
          </div>
        </div>

        {/* Right: cozy library illustration */}
        <div className="relative mx-auto w-full max-w-lg lg:max-w-none">
          <LibraryIllustration />
        </div>
      </div>
    </section>
  );
}

function CheckIcon() {
  return (
    <svg
      width="14"
      height="14"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      style={{ color: "var(--color-accent)" }}
      aria-hidden
    >
      <polyline points="20 6 9 17 4 12" />
    </svg>
  );
}

/**
 * A flat, paper-toned scene: a tall bookshelf with spines,
 * a steaming mug of coffee, and an open book on a small desk.
 */
function LibraryIllustration() {
  const navy = "var(--color-primary)";
  const cream = "#F3EEE4";
  const beige = "#F8F4EC";
  const gold = "var(--color-accent)";
  const text = "#253746";

  return (
    <svg
      viewBox="0 0 520 460"
      xmlns="http://www.w3.org/2000/svg"
      role="img"
      aria-label="A cozy illustration of a bookshelf, a coffee mug, and an open book"
      className="w-full h-auto drop-shadow-[0_30px_40px_rgba(16,42,67,0.12)]"
    >
      {/* Soft cream panel behind scene */}
      <rect x="20" y="20" width="480" height="420" rx="24" fill={beige} />

      {/* Wall lamp glow */}
      <circle cx="430" cy="70" r="60" fill={gold} opacity="0.12" />
      <circle cx="430" cy="70" r="30" fill={gold} opacity="0.18" />

      {/* Desk surface */}
      <rect x="40" y="360" width="440" height="22" rx="6" fill={navy} />
      <rect x="40" y="358" width="440" height="4" rx="2" fill="#0B1F33" />

      {/* Bookshelf */}
      <g>
        {/* Frame */}
        <rect x="60" y="40" width="220" height="320" rx="6" fill={navy} />
        {/* Shelves */}
        <rect x="68" y="48" width="204" height="6" fill="#0B1F33" />
        <rect x="68" y="138" width="204" height="6" fill="#0B1F33" />
        <rect x="68" y="228" width="204" height="6" fill="#0B1F33" />
        <rect x="68" y="318" width="204" height="6" fill="#0B1F33" />

        {/* Shelf 1: Books */}
        <BookSpine x={72} y={56} width={18} height={80} fill="#E8DCC4" title="A" />
        <BookSpine
          x={92}
          y={62}
          width={16}
          height={74}
          fill={cream}
          accent={gold}
          title="B"
        />
        <BookSpine x={110} y={52} width={20} height={84} fill="#102A43" light />
        <BookSpine x={132} y={60} width={16} height={76} fill="#D8C9A8" title="C" />
        {/* Leaning book */}
        <rect
          x="150"
          y="55"
          width="56"
          height="14"
          rx="2"
          fill={cream}
          transform="rotate(-8 178 62)"
        />
        <rect
          x="155"
          y="58"
          width="46"
          height="2"
          fill={gold}
          transform="rotate(-8 178 60)"
        />
        <BookSpine
          x={210}
          y={58}
          width={18}
          height={78}
          fill="#102A43"
          light
          title="D"
        />
        <BookSpine
          x={230}
          y={64}
          width={20}
          height={72}
          fill="#E8DCC4"
          title="E"
        />
        <BookSpine x={252} y={56} width={18} height={80} fill="#D8C9A8" title="F" />

        {/* Shelf 2: Small plant + stack + books */}
        <Plant x={74} y={104} />
        <rect x="118" y="120" width="36" height="14" rx="2" fill={cream} />
        <rect x="118" y="106" width="36" height="14" rx="2" fill="#E8DCC4" />
        <rect x="118" y="92" width="36" height="14" rx="2" fill="#D8C9A8" />
        <BookSpine
          x={160}
          y={92}
          width={18}
          height={42}
          fill="#102A43"
          light
          title="G"
        />
        <BookSpine
          x={180}
          y={96}
          width={16}
          height={38}
          fill={cream}
          accent={gold}
          title="H"
        />
        <BookSpine x={198} y={92} width={20} height={42} fill="#E8DCC4" title="I" />
        <BookSpine
          x={220}
          y={94}
          width={16}
          height={40}
          fill="#102A43"
          light
          title="J"
        />
        <BookSpine x={238} y={96} width={14} height={38} fill="#D8C9A8" title="K" />
        <Cylinder
          x={256}
          y={92}
          width={14}
          height={42}
          fill="#102A43"
          text="★"
          light
        />

        {/* Shelf 3: All books, varied */}
        <BookSpine x={72} y={236} width={18} height={80} fill="#E8DCC4" title="L" />
        <BookSpine
          x={92}
          y={240}
          width={16}
          height={76}
          fill={cream}
          accent={gold}
          title="M"
        />
        <BookSpine x={110} y={232} width={20} height={84} fill="#102A43" light />
        {/* Leaning trio */}
        <rect
          x="132"
          y="240"
          width="48"
          height="14"
          rx="2"
          fill="#D8C9A8"
          transform="rotate(-6 156 247)"
        />
        <rect
          x="144"
          y="246"
          width="14"
          height="80"
          fill="#102A43"
        />
        <BookSpine x={184} y={238} width={18} height={78} fill={cream} title="N" />
        <BookSpine
          x={204}
          y={240}
          width={16}
          height={76}
          fill="#E8DCC4"
          accent={gold}
          title="O"
        />
        <BookSpine
          x={222}
          y={232}
          width={18}
          height={84}
          fill="#102A43"
          light
          title="P"
        />
        <BookSpine x={242} y={238} width={20} height={78} fill="#D8C9A8" title="Q" />

        {/* Shelf 4: Decorative */}
        <Plant x={76} y={296} />
        <rect x="116" y="300" width="40" height="36" rx="3" fill={cream} />
        <rect x="120" y="296" width="32" height="6" rx="2" fill="#D8C9A8" />
        <Clock x={170} y={294} />
        <BookSpine
          x={210}
          y={292}
          width={18}
          height={42}
          fill="#102A43"
          light
          title="R"
        />
        <BookSpine
          x={230}
          y={294}
          width={16}
          height={40}
          fill="#E8DCC4"
          title="S"
        />
        <BookSpine
          x={248}
          y={290}
          width={20}
          height={44}
          fill={cream}
          accent={gold}
          title="T"
        />
      </g>

      {/* Coffee mug on desk */}
      <g transform="translate(320 300)">
        {/* Saucer */}
        <ellipse cx="38" cy="74" rx="46" ry="8" fill="#0B1F33" opacity="0.25" />
        <ellipse cx="38" cy="72" rx="42" ry="6" fill={cream} />
        {/* Mug body */}
        <path
          d="M8 12 L68 12 L62 68 C62 72 14 72 14 68 Z"
          fill={navy}
        />
        {/* Inner cup rim */}
        <ellipse cx="38" cy="12" rx="30" ry="6" fill="#0B1F33" />
        <ellipse cx="38" cy="12" rx="26" ry="4" fill={cream} />
        <ellipse cx="38" cy="12" rx="22" ry="3" fill={text} opacity="0.7" />
        {/* Handle */}
        <path
          d="M68 24 C88 24 88 56 64 56"
          fill="none"
          stroke={navy}
          strokeWidth="6"
          strokeLinecap="round"
        />
        {/* Gold rim band */}
        <path
          d="M11 18 L65 18"
          stroke={gold}
          strokeWidth="1.5"
          opacity="0.6"
        />
        {/* Steam */}
        <path
          d="M28 -8 C32 -16 24 -24 30 -32"
          fill="none"
          stroke={navy}
          strokeWidth="1.5"
          strokeLinecap="round"
          opacity="0.4"
        />
        <path
          d="M42 -8 C46 -16 38 -24 44 -32"
          fill="none"
          stroke={navy}
          strokeWidth="1.5"
          strokeLinecap="round"
          opacity="0.4"
        />
        <path
          d="M52 -10 C56 -18 48 -26 54 -34"
          fill="none"
          stroke={navy}
          strokeWidth="1.5"
          strokeLinecap="round"
          opacity="0.3"
        />
      </g>

      {/* Open book on desk */}
      <g transform="translate(380 332)">
        <path
          d="M0 30 L60 18 L60 50 L0 62 Z"
          fill={cream}
          stroke={navy}
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <path
          d="M60 18 L120 30 L120 62 L60 50 Z"
          fill="#E8DCC4"
          stroke={navy}
          strokeWidth="1.5"
          strokeLinejoin="round"
        />
        <path d="M60 18 L60 50" stroke={navy} strokeWidth="1.5" />
        {/* Lines */}
        <line x1="8" y1="36" x2="52" y2="28" stroke={text} strokeWidth="1" opacity="0.5" />
        <line
          x1="8"
          y1="42"
          x2="52"
          y2="34"
          stroke={text}
          strokeWidth="1"
          opacity="0.5"
        />
        <line
          x1="8"
          y1="48"
          x2="52"
          y2="40"
          stroke={text}
          strokeWidth="1"
          opacity="0.5"
        />
        <line x1="68" y1="28" x2="112" y2="36" stroke={text} strokeWidth="1" opacity="0.5" />
        <line x1="68" y1="34" x2="112" y2="42" stroke={text} strokeWidth="1" opacity="0.5" />
        <line x1="68" y1="40" x2="112" y2="48" stroke={text} strokeWidth="1" opacity="0.5" />
        {/* Bookmark */}
        <path
          d="M40 18 L40 60 L46 54 L52 60 L52 22 Z"
          fill={gold}
        />
      </g>

      {/* Floor line accent */}
      <rect x="20" y="438" width="480" height="2" fill={navy} opacity="0.08" />
    </svg>
  );
}

/* ---------- Atoms ---------- */

function BookSpine({
  x,
  y,
  width,
  height,
  fill,
  accent,
  title,
  light,
}: {
  x: number;
  y: number;
  width: number;
  height: number;
  fill: string;
  accent?: string;
  title?: string;
  light?: boolean;
}) {
  const text = light ? "#FCFAF5" : "#102A43";
  return (
    <g>
      <rect x={x} y={y} width={width} height={height} rx={2} fill={fill} />
      {accent && (
        <rect
          x={x + width / 2 - 1.25}
          y={y + 8}
          width={2.5}
          height={height - 16}
          fill={accent}
          opacity={0.85}
        />
      )}
      {title && (
        <text
          x={x + width / 2}
          y={y + height / 2 + 4}
          textAnchor="middle"
          fontFamily="Georgia, serif"
          fontSize={Math.max(10, Math.min(13, width - 4))}
          fontWeight={700}
          fill={text}
          opacity={0.9}
        >
          {title}
        </text>
      )}
    </g>
  );
}

function Cylinder({
  x,
  y,
  width,
  height,
  fill,
  text,
  light,
}: {
  x: number;
  y: number;
  width: number;
  height: number;
  fill: string;
  text?: string;
  light?: boolean;
}) {
  return (
    <g>
      <rect x={x} y={y} width={width} height={height} rx={width / 2} fill={fill} />
      {text && (
        <text
          x={x + width / 2}
          y={y + height / 2 + 5}
          textAnchor="middle"
          fontFamily="Georgia, serif"
          fontSize={width - 4}
          fill={light ? "#FCFAF5" : "#FCFAF5"}
        >
          {text}
        </text>
      )}
    </g>
  );
}

function Plant({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      {/* Pot */}
      <path
        d="M0 24 L24 24 L21 40 L3 40 Z"
        fill="#B86B4B"
      />
      <rect x="0" y="22" width="24" height="3" rx="1" fill="#9E5638" />
      {/* Leaves */}
      <path
        d="M12 22 C6 14 8 4 12 2 C16 4 18 14 12 22"
        fill="#4F7A4A"
      />
      <path
        d="M12 22 C2 18 -2 8 4 4 C8 8 14 14 12 22"
        fill="#3F6A3A"
      />
      <path
        d="M12 22 C22 18 26 8 20 4 C16 8 10 14 12 22"
        fill="#4F7A4A"
      />
    </g>
  );
}

function Clock({ x, y }: { x: number; y: number }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle cx="18" cy="18" r="18" fill="#102A43" />
      <circle cx="18" cy="18" r="14" fill="#FCFAF5" />
      <line x1="18" y1="18" x2="18" y2="8" stroke="#102A43" strokeWidth="1.5" />
      <line x1="18" y1="18" x2="26" y2="18" stroke="#102A43" strokeWidth="1.5" />
      <circle cx="18" cy="18" r="1.5" fill="#C49A3A" />
    </g>
  );
}
