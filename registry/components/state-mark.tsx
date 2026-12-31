import { cn } from "@/lib/utils";

const inks = { good: "text-green-ink", slow: "text-yellow-ink", down: "text-red-ink" };
const strokes = { good: "stroke-green-soft", slow: "stroke-yellow-soft", down: "stroke-red-soft" };

/** Each state has its own shape, so nobody needs the color: a check, a triangle and a cross. It stands on a soft tint of the same color. */
export function StateMark({ level, className }: { level?: "slow" | "down"; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={cn("size-5 shrink-0", inks[level ?? "good"], className)} fill="currentColor" aria-hidden="true">
      {level === "slow" ? <path d="M12 3.5 2 20.500h20z" stroke="currentColor" strokeWidth="2" strokeLinejoin="round" /> : level ? <rect x="2" y="2" width="20" height="20" rx="5" /> : <circle cx="12" cy="12" r="10" />}
      <path
        d={level === "slow" ? "M12 10v4.500M12 17.500h.01" : level ? "M8.500 8.500l7 7M15.500 8.500l-7 7" : "m7.500 12.300 3 3 6-6.300"}
        fill="none"
        className={strokes[level ?? "good"]}
        strokeWidth="2.25"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}
