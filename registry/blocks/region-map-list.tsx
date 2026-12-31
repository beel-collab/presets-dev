"use client";

import { type KeyboardEvent, useEffect, useRef, useState } from "react";
import { Button } from "@/components/presets/button";
import { Letter, type Shown } from "@/components/presets/region-map-tiles";
import { cn } from "@/lib/utils";

/** How many regions a phone shows before people ask for the rest. Beside the map the list scrolls instead. */
const few = 6;

interface RegionListProps {
  label: string;
  /** From high to low. */
  regions: Shown[];
  /** What the numbers are, for the line above the list. */
  measure: string;
  /** The number of a full bar. */
  most: number;
  picked: string[];
  pointed?: string;
  onPoint: (code?: string) => void;
  onPick: (code: string) => void;
  write: (value: number | null) => string;
}

export function RegionList({ label, regions, measure, most, picked, pointed, onPoint, onPick, write }: RegionListProps) {
  const [isLong, setIsLong] = useState(false);
  const [stop, setStop] = useState<string>();
  const list = useRef<HTMLUListElement>(null);
  const first = regions.some(({ code }) => code === stop) ? stop : regions[0]?.code;

  // A region people point at on the map scrolls into view, and only inside the list.
  useEffect(() => {
    const box = list.current;
    const row = pointed && box?.querySelector<HTMLElement>(`[data-row="${CSS.escape(pointed)}"]`);
    if (!box || !row || row.matches(":hover")) return;
    const [top, bottom] = [row.offsetTop, row.offsetTop + row.offsetHeight];
    const to = top < box.scrollTop ? top - 8 : bottom > box.scrollTop + box.clientHeight - 40 ? bottom - box.clientHeight + 48 : undefined;
    if (to !== undefined) box.scrollTo({ top: to, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  }, [pointed]);

  function move(event: KeyboardEvent<HTMLButtonElement>) {
    const rows = [...(list.current?.querySelectorAll<HTMLElement>("[data-row]") ?? [])].filter((row) => row.offsetParent);
    const now = rows.indexOf(event.currentTarget);
    const next = { ArrowDown: now + 1, ArrowUp: now - 1, Home: 0, End: rows.length - 1 }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    rows[Math.min(Math.max(next, 0), rows.length - 1)]?.focus();
  }

  return (
    <div className="flex flex-col @3xl:min-h-0">
      <p aria-hidden="true" className="flex justify-between gap-4 px-4 pt-4 pb-1 text-xs text-muted-foreground">
        <span>High to low</span>
        <span>{measure}</span>
      </p>
      <div className="relative @3xl:min-h-0 @3xl:flex-1">
      <ul ref={list} tabIndex={-1} aria-label={label} onPointerLeave={() => onPoint(undefined)} className="relative px-3 pb-2 outline-none [scrollbar-width:thin] @3xl:absolute @3xl:inset-0 @3xl:overflow-y-auto @3xl:[mask-image:linear-gradient(to_top,transparent,black_3rem)] @3xl:pb-10">
        {regions.map(({ code, name, value, place: rank }, index) => {
          const place = picked.indexOf(code);
          return (
            <li key={code} className={cn(!isLong && index >= few && "@max-3xl:hidden")}>
              <button
                type="button"
                data-row={code}
                aria-pressed={place >= 0}
                tabIndex={code === first ? 0 : -1}
                onKeyDown={move}
                onFocus={(event) => {
                  setStop(code);
                  if (event.currentTarget.matches(":focus-visible")) onPoint(code);
                }}
                onBlur={() => onPoint(undefined)}
                onPointerEnter={() => onPoint(code)}
                onClick={() => onPick(code)}
                className={cn("relative flex h-10 pointer-coarse:h-11 w-full cursor-pointer items-center gap-2.5 rounded-md px-2 text-left text-sm -outline-offset-2 outline-ring transition-colors focus-visible:outline-2", pointed === code && "bg-accent")}
              >
                <span className="w-5 shrink-0 text-xs text-muted-foreground tabular-nums">{rank || ""}</span>
                <span title={name} className={cn("min-w-0 truncate", place >= 0 && "font-semibold")}>
                  {name}
                </span>
                <span aria-hidden="true" className="-ml-1 text-xs text-muted-foreground">
                  {code}
                </span>
                {place >= 0 && <Letter place={place} />}
                <span className={cn("ml-auto shrink-0 tabular-nums", value === null ? "text-muted-foreground" : "font-medium")}>{write(value)}</span>
                {/* The bar shows how far apart the regions are. A place in a list alone hides that. */}
                <span aria-hidden="true" className="absolute right-2 bottom-1 left-9.5 h-1 overflow-hidden rounded-full bg-muted">
                  {value !== null && <span className="block h-full rounded-full bg-chart-1 transition-[width] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none" style={{ width: `${(Math.max(value, 0) / (most || 1)) * 100}%` }} />}
                </span>
              </button>
            </li>
          );
        })}
      </ul>
      </div>
      {regions.length > few && (
        <Button variant="ghost" size="sm" aria-expanded={isLong} className="mb-2 ml-3 px-2 text-muted-foreground @3xl:hidden" onClick={() => setIsLong(!isLong)}>
          {isLong ? "Show fewer" : `Show all ${regions.length}`}
        </Button>
      )}
    </div>
  );
}
