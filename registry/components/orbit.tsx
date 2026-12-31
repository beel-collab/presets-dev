"use client";

import { Radio } from "@base-ui/react/radio";
import { RadioGroup } from "@base-ui/react/radio-group";
import { type CSSProperties, type ReactNode, useState } from "react";
import { cn } from "@/lib/utils";

export interface OrbitItem {
  value: string;
  /** The name. It shows when people point at the sign. */
  label: string;
  /** A sign, a logo or an avatar. It fills the circle, so give it size-full or a size of its own. */
  icon: ReactNode;
  /** One word for something that is done, such as "Connected". It shows as a check. */
  mark?: string;
  /** 0 is the ring next to the center. Without it, items spread over the rings by themselves. */
  ring?: number;
  /** Steps back, such as when a filter leaves it out. People can still choose it. */
  faded?: boolean;
}

export interface OrbitProps extends Omit<RadioGroup.Props<string>, "className" | "children" | "onValueChange"> {
  items: OrbitItem[];
  /** What everything belongs to, such as your logo. */
  center: ReactNode;
  onValueChange?: (value: string) => void;
  className?: string;
}

// Radius, angle and turn are numbers of their own, so items travel along the ring and never cut through the middle.
const css = `
@property --orbit-turn { syntax: "<angle>"; inherits: true; initial-value: 0deg; }
@property --orbit-in { syntax: "<number>"; inherits: true; initial-value: 1; }
[data-slot=orbit] { container-type: inline-size; transition: --orbit-in 700ms cubic-bezier(0.16, 1, 0.3, 1); }
[data-slot=orbit-ring] {
  --item: clamp(2.5rem, 13cqw, 3.5rem); --hub: clamp(3.25rem, 19cqw, 5.5rem);
  --radius-now: calc((50cqw - var(--item) * 0.6) * var(--share) * (0.75 + var(--orbit-in) * 0.25));
  transition: --orbit-turn 500ms cubic-bezier(0.3, 0, 0.1, 1);
}
[data-slot=orbit-item] {
  --at: calc(var(--angle) + var(--orbit-turn) - (1 - var(--orbit-in)) * 50deg);
  width: var(--item); height: var(--item); margin: calc(var(--item) / -2); opacity: var(--orbit-in);
  transform: rotate(var(--at)) translateY(calc(var(--radius-now) * -1)) rotate(calc(var(--at) * -1));
}
[data-slot=orbit-line] { height: calc(var(--radius-now) - var(--item) / 2); transform: rotate(calc(var(--angle) + var(--orbit-turn) - (1 - var(--orbit-in)) * 50deg)); }
@container (width < 24rem) { [data-slot=orbit-ring] { --item: max(2.5rem, 14.5cqw); } }
@starting-style { [data-slot=orbit] { --orbit-in: 0; } }
@media (prefers-reduced-motion: reduce) { [data-slot=orbit], [data-slot=orbit-ring] { transition: none; } }
`;

/** How far each ring is from the center, compared to the last one. */
const shareOf = (ring: number, count: number) => (count === 1 ? 0.9 : count === 2 ? [0.56, 1][ring] : 0.42 + (0.58 * ring) / (count - 1));

function toRings(items: OrbitItem[]) {
  const count = items.length > 18 ? 3 : items.length > 7 ? 2 : 1;
  const all = Array.from({ length: count }, (_, ring) => shareOf(ring, count)).reduce((sum, share) => sum + share, 0);
  const rings: OrbitItem[][] = [];
  let ring = 0;
  for (const item of items) {
    const place = item.ring ?? ring;
    (rings[place] ??= []).push(item);
    if (item.ring === undefined && ring < count - 1 && rings[ring].length >= Math.round((items.length * shareOf(ring, count)) / all)) ring++;
  }
  return rings.filter(Boolean);
}

/** The turn that is closest to the one now, so a ring never goes the long way round. */
const nearest = (target: number, now: number, step = 360) => target + Math.round((now - target) / step) * step;

/** Turns the ring until the chosen item is on top. Rings closer to the center open a gap for the line. */
function turnTo(rings: OrbitItem[][], value: string | undefined, before: number[]) {
  const chosen = rings.findIndex((ring) => ring.some((item) => item.value === value));
  return rings.map((ring, index) => {
    const step = 360 / ring.length;
    const now = before[index] ?? index * 20;
    if (index === chosen) return nearest(-ring.findIndex((item) => item.value === value) * step, now);
    return index < chosen ? nearest(step / 2, now, step) : now;
  });
}

/** Things in rings around what they belong to. Choosing one turns its ring until it is on top. */
export function Orbit({ items, center, value: given, defaultValue, onValueChange, className, ...props }: OrbitProps) {
  const [own, setOwn] = useState(defaultValue);
  const value = given === undefined ? own : given;
  const rings = toRings(items);
  const key = `${value} ${rings.map((ring) => ring.length)}`;
  const [turned, setTurned] = useState(() => ({ key, turns: turnTo(rings, value, []) }));
  if (turned.key !== key) setTurned({ key, turns: turnTo(rings, value, turned.turns) });
  const chosen = rings.findIndex((ring) => ring.some((item) => item.value === value));

  return (
    <RadioGroup<string>
      data-slot="orbit"
      value={value ?? (null as unknown as string)}
      onValueChange={(next) => {
        setOwn(next);
        onValueChange?.(next);
      }}
      className={cn("relative isolate mx-auto aspect-square w-full max-w-md min-w-0 text-sm", className)}
      {...props}
    >
      <style href="orbit" precedence="default">
        {css}
      </style>
      {rings.map((ring, index) => (
        <span key={index} data-slot="orbit-ring" className="contents" style={{ "--share": shareOf(index, rings.length), "--orbit-turn": `${turned.turns[index]}deg` } as CSSProperties}>
          <span
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-1/2 -z-10 -translate-1/2 rounded-full border"
            style={{ width: "calc(var(--radius-now) * 2)", height: "calc(var(--radius-now) * 2)" }}
          />
          {/* Grows out of the center to the new item, and turns with it. */}
          {index === chosen && (
            <span
              key={value}
              data-slot="orbit-line"
              aria-hidden="true"
              className="pointer-events-none absolute bottom-1/2 left-1/2 w-px origin-bottom bg-input transition-[scale] duration-300 ease-out motion-reduce:transition-none starting:scale-y-0"
              style={{ "--angle": `${(ring.findIndex((item) => item.value === value) * 360) / ring.length}deg` } as CSSProperties}
            />
          )}
          {ring.map((item, at) => (
            <Radio.Root
              key={item.value}
              value={item.value}
              data-slot="orbit-item"
              aria-label={item.mark ? `${item.label}, ${item.mark}` : item.label}
              className="group/orbit absolute top-1/2 left-1/2 cursor-pointer rounded-full outline-ring select-none hover:z-10 focus-visible:z-10 focus-visible:outline-2 focus-visible:outline-offset-4 data-disabled:cursor-not-allowed"
              data-faded={item.faded || undefined}
              style={{ "--angle": `${(at * 360) / ring.length}deg` } as CSSProperties}
            >
              <span className="relative grid size-full place-items-center rounded-full border border-border/60 bg-card text-card-foreground shadow-md shadow-black/5 transition-[scale,box-shadow,opacity] duration-200 ease-out group-hover/orbit:scale-108 group-active/orbit:scale-100 group-data-checked/orbit:scale-115 group-data-checked/orbit:ring-[1.5px] group-data-checked/orbit:ring-foreground group-data-faded/orbit:opacity-25 motion-reduce:transition-none">
                {item.icon}
                {item.mark && (
                  <span className="absolute -end-1 -top-1 grid size-5 place-items-center rounded-full bg-card text-success shadow-sm">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="size-3">
                      <path d="M5 12.5 10 17.5 19.5 7" />
                    </svg>
                  </span>
                )}
              </span>
              <span
                data-slot="orbit-name"
                aria-hidden="true"
                className="pointer-events-none absolute top-full left-1/2 mt-2 -translate-x-1/2 rounded-md bg-popover px-2 py-0.5 text-xs font-medium whitespace-nowrap text-popover-foreground opacity-0 shadow-(--shadow-popup) transition-opacity duration-150 group-hover/orbit:opacity-100 group-focus-visible/orbit:opacity-100 motion-reduce:transition-none"
              >
                {item.label}
              </span>
            </Radio.Root>
          ))}
        </span>
      ))}
      <span className="absolute top-1/2 left-1/2 grid size-[clamp(3.25rem,19cqw,5.5rem)] -translate-1/2 place-items-center rounded-full border border-border/60 bg-card text-center font-semibold text-card-foreground shadow-md shadow-black/5">{center}</span>
    </RadioGroup>
  );
}
