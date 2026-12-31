import { cn } from "@/lib/utils";

const [columns, rows] = [20, 5];

/** A hundred people, one for each percent. A release does not go from left to right, so they are mixed. */
export function ReleaseCrowd({ percent, bad }: { percent: number; /** Something is wrong for the ones who have it. */ bad: boolean }) {
  return (
    <svg aria-hidden="true" viewBox={`0 0 ${columns * 12} ${rows * 16}`} className="block w-full">
      {Array.from({ length: columns * rows }, (_, index) => {
        // 37 and 100 share no divisor, so each place comes once.
        const place = (index * 37 + 11) % 100;
        const has = place < percent;
        return (
          <g
            key={index}
            transform={`translate(${(index % columns) * 12 + 6} ${Math.floor(index / columns) * 16 + 8})`}
          >
            <g
              style={{ transitionDelay: `${(place % 25) * 18}ms` }}
              className={cn("transition-[fill,scale] duration-300 ease-[cubic-bezier(0.34,1.56,0.64,1)] motion-reduce:transition-none", has ? (bad ? "fill-destructive" : "fill-primary") : "scale-90 fill-[color-mix(in_oklab,var(--muted-foreground)_34%,transparent)]")}
            >
              <circle cy="-3.4" r="2.7" />
              <path d="M-4.4 6.2a4.4 4.9 0 0 1 8.8 0 .8.8 0 0 1-.8.8h-7.2a.8.8 0 0 1-.8-.8z" />
            </g>
          </g>
        );
      })}
    </svg>
  );
}
