/**
 * Decorative default avatar used when a user hasn't uploaded one yet.
 * Designed to feel warm and library-cozy rather than generic.
 */
export default function DefaultAvatar({ size = 120 }: { size?: number }) {
  return (
    <svg
      viewBox="0 0 120 120"
      width={size}
      height={size}
      role="img"
      aria-label="Default avatar"
      className="block"
    >
      <defs>
        <linearGradient id="avaBg" x1="0" y1="0" x2="1" y2="1">
          <stop offset="0%" stopColor="#F3EEE4" />
          <stop offset="100%" stopColor="#E7DECB" />
        </linearGradient>
      </defs>
      <circle cx="60" cy="60" r="60" fill="url(#avaBg)" />
      <circle cx="60" cy="48" r="22" fill="#102A43" />
      <path
        d="M16 108c4-22 22-34 44-34s40 12 44 34z"
        fill="#102A43"
      />
      {/* small book accent */}
      <path d="M88 92l8 4-8 4z" fill="#C49A3A" />
    </svg>
  );
}