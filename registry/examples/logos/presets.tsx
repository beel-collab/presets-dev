/** The logo of the sample company, in the color of the theme. Use your own. */
export function PresetsLogo({ className = "size-8 shrink-0" }: { className?: string }) {
  return (
    <svg viewBox="0 0 160 160" role="img" aria-label="Presets" className={className}>
      <rect width="160" height="160" rx="40" className="fill-primary" />
      <path transform="translate(30 30)" className="fill-primary-foreground" d="M4 0H7a40 40 0 0 1 40 40a3 3 0 0 0 6 0V4a4 4 0 0 1 4-4H96a4 4 0 0 1 4 4V7a40 40 0 0 1-40 40a3 3 0 0 0 0 6H96a4 4 0 0 1 4 4V96a4 4 0 0 1-4 4H93a40 40 0 0 1-40-40a3 3 0 0 0-6 0V96a4 4 0 0 1-4 4H4a4 4 0 0 1-4-4V93a40 40 0 0 1 40-40a3 3 0 0 0 0-6H4a4 4 0 0 1-4-4V4a4 4 0 0 1 4-4Z" />
    </svg>
  );
}
