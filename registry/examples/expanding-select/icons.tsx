import type { ReactNode } from "react";

function Icon({ className, children }: { className: string; children: ReactNode }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className={className}>
      {children}
    </svg>
  );
}

/** A circle that fills up on the way to done. */
export function Step({ filled, className }: { filled: number; className: string }) {
  return (
    <Icon className={className}>
      <circle cx="12" cy="12" r="8.5" />
      <circle cx="12" cy="12" r="2.75" strokeWidth="5.5" strokeLinecap="butt" pathLength="100" strokeDasharray={`${filled} 100`} transform="rotate(-90 12 12)" />
    </Icon>
  );
}

export const Finished = () => (
  <Icon className="text-success">
    <circle cx="12" cy="12" r="9.5" fill="currentColor" stroke="none" />
    <path d="m8 12.4 2.8 2.8 5.2-5.6" className="stroke-popover" />
  </Icon>
);

/** One, two or three bars. The others stay pale. */
export const Bars = ({ count }: { count: number }) => (
  <Icon className="text-foreground">
    {[0, 1, 2].map((bar) => (
      <path key={bar} strokeWidth="3.5" d={`M${6 + bar * 6} 18.5v-${3 + bar * 5}`} className={bar < count ? undefined : "opacity-25"} />
    ))}
  </Icon>
);
