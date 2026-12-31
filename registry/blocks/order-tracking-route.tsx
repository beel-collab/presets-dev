"use client";

import { cn } from "@/lib/utils";

export interface OrderStop {
  name: string;
  place?: string;
  /** When the parcel was there, in the time of that place, such as "2026-12-26T18:40". Empty when it is still to come. */
  at?: string;
}

// When a new parcel or the money is on its way, only the drawing gets weaker. The words stay readable.
const weak = "transition-[opacity,background-color,border-color] group-data-stopped:opacity-40";
const line = "absolute rounded-full @max-xl:top-5 @max-xl:bottom-0 @max-xl:left-1.25 @max-xl:w-0.5 @xl:top-1.25 @xl:right-0 @xl:left-5 @xl:h-0.5";
const ease = "duration-700 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none";

/** The way of the parcel: across with room, down on a phone. The box sits between the last stop and the next one. */
export function OrderRoute({ stops, stopped, write }: { stops: OrderStop[]; stopped: boolean; write: (at: string) => string }) {
  const last = stops.findLastIndex(({ at }) => at);

  return (
    <ol className="group flex flex-col @xl:flex-row" data-stopped={stopped || undefined}>
      {stops.map(({ name, place, at }, index) => {
        const isEnd = index === stops.length - 1;
        const isPast = index <= last;
        const isHere = index === last && !isEnd;
        return (
          <li key={index} aria-current={index === last ? "step" : undefined} className="relative min-w-0 @max-xl:min-h-14 @max-xl:pb-5 @max-xl:pl-8 @max-xl:last:min-h-0 @max-xl:last:pb-0 @xl:flex-1 @xl:pt-7 @xl:pr-4 @xl:last:max-w-1/4 @xl:last:flex-none @xl:last:pr-0">
            <span
              aria-hidden="true"
              className={cn("absolute top-1 left-0 size-3 rounded-full border-2 @xl:top-0", weak, ease, isPast ? "border-success bg-success" : "border-muted-foreground/60")}
            />
            {!isEnd && (
              <span aria-hidden="true" className={cn(line, weak, ease, "@xl:mr-2")}>
                <span className="absolute inset-0 rounded-full bg-muted-foreground/30" />
                <span
                  className={cn("absolute inset-0 origin-top-left rounded-full bg-success transition-[scale]", ease, isHere ? "@max-xl:scale-y-50 @xl:scale-x-50" : !isPast && "@max-xl:scale-y-0 @xl:scale-x-0")}
                />
                {isHere && (
                  <span className="absolute top-1/2 left-1/2 grid size-8 -translate-1/2 place-items-center rounded-full bg-green-soft text-green-ink ring-4 ring-card">
                    <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                      <path d="m12 3 8 4.5v9L12 21l-8-4.5v-9zM4.2 7.6 12 12l7.8-4.4M12 12v9M8 5.3l8 4.5" />
                    </svg>
                  </span>
                )}
              </span>
            )}
            <p className={cn("leading-5 text-pretty wrap-anywhere", index === last ? "font-semibold" : !isPast && "text-muted-foreground")}>{name}</p>
            <p className="text-xs leading-5 wrap-anywhere text-muted-foreground tabular-nums">
              {place && <span className="block">{place}</span>}
              {at ? <time dateTime={at}>{write(at)}</time> : <span className="sr-only">Not yet</span>}
            </p>
          </li>
        );
      })}
    </ol>
  );
}
