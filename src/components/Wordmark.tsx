/** "the melt society" wordmark: the dot of the i... is a drip. Pure SVG + text so it stays crisp. */
export function Wordmark({ className = '' }: { className?: string }) {
  return (
    <span className={`wordmark ${className}`}>
      <span className="wordmark__the serif">the</span>
      <span className="wordmark__melt">
        MELT
        <svg className="wordmark__drip" viewBox="0 0 40 26" aria-hidden>
          <path d="M0 0h40v3c-3 0-4 2-4 6s-2 7-4 7-4-3-4-7-2-5-4-5-3 3-3 9-2 9-4.5 9S12 19 12 13 10 7 8 7 5 9 5 12s-2 4-3 4-2-2-2-5z" fill="currentColor" />
        </svg>
      </span>
      <span className="wordmark__society mono">society</span>
    </span>
  );
}
