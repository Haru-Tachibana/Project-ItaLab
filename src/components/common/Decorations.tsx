interface DecorationProps {
  className?: string;
}

/** Small drawings with no meaning of their own, hidden from screen readers. */
export function Heart({ className = "size-4" }: DecorationProps) {
  return (
    <svg viewBox="0 0 20 20" className={`shrink-0 text-accent ${className}`} aria-hidden="true">
      <path
        d="M10 18C2 12 1 8 1 6.5A4.5 4.5 0 0 1 10 5A4.5 4.5 0 0 1 19 6.5C19 8 18 12 10 18Z"
        fill="currentColor"
      />
    </svg>
  );
}

export function Bow({ className = "h-6" }: DecorationProps) {
  return (
    <svg viewBox="0 0 40 28" className={`shrink-0 text-accent ${className}`} aria-hidden="true">
      <g fill="currentColor">
        <path d="M18 13L10 26L16 24.5L18 27.5L21 15ZM22 13L30 26L24 24.5L22 27.5L19 15Z" />
        <path d="M20 12C13 1 2 0 2 10S13 22 20 12ZM20 12C27 1 38 0 38 10S27 22 20 12Z" />
      </g>
      <circle cx="20" cy="12" r="4.5" className="text-accent-strong" fill="currentColor" />
    </svg>
  );
}

/** A face made of text characters. It never breaks across lines, and screen readers skip it. */
export function Kaomoji({ text }: { text: string }) {
  return (
    <span className="inline-block whitespace-nowrap text-accent-strong" aria-hidden="true">
      {text}
    </span>
  );
}
