"use client";

import { type CSSProperties, type KeyboardEvent, useRef, useState } from "react";
import { ChartTip } from "@/components/presets/chart-parts";
import { nextTile, type readMap, type Region, type Step } from "@/components/presets/region-map-layout";
import { cn } from "@/lib/utils";

/** From low to high, how much of the chart color each step has. Text stands on the tiles, so theirs stay paler than the regions of a real map. */
const shares = { tiles: [8, 20, 35, 52, 72], shapes: [16, 34, 54, 77, 100] };
export const noNumber = "bg-[repeating-linear-gradient(135deg,var(--secondary)_0_2px,transparent_2px_6px)] text-muted-foreground";

/** The color of a step. With fewer than five steps, the first and the last one keep the palest and the strongest color. */
export function colorOf(step: number, steps: Step[], kind: keyof typeof shares) {
  if (step < 0) return undefined;
  const share = shares[kind][steps.length < 2 ? 2 : Math.round((step / (steps.length - 1)) * 4)];
  return `color-mix(in oklab, var(--chart-1) ${share}%, var(--card))`;
}

/** The letter of a region that was chosen: A is filled and B has a line around it. */
export function Letter({ place, className, style }: { place: number; className?: string; style?: CSSProperties }) {
  return (
    <span className={cn("grid size-5 shrink-0 place-items-center rounded-full border-2 border-foreground text-xs leading-none font-semibold", place ? "bg-card text-foreground" : "bg-foreground text-background", className)} style={style}>{"AB"[place]}</span>
  );
}

export interface Shown extends Region {
  /** The number that is on the map now, and its step on the scale. */
  value: number | null;
  step: number;
  /** Its place among all regions, starting at 1. Equal numbers share one. */
  place: number;
}

export interface MapProps {
  label: string;
  regions: Map<string, Shown>;
  steps: Step[];
  measure: string;
  /** Only these stay strong. */
  onlyStep?: number;
  picked: string[];
  pointed?: string;
  onPoint: (code?: string) => void;
  onPick: (code: string) => void;
  write: (value: number | null) => string;
}

export function Tiles({ label, tiles, columns, regions, steps, measure, onlyStep, picked, pointed, onPoint, onPick, write, writeShort }: MapProps & ReturnType<typeof readMap> & { writeShort: (value: number) => string }) {
  const [stop, setStop] = useState(tiles[0]?.code);
  const box = useRef<HTMLDivElement>(null);
  const shown = tiles.find(({ code }) => code === pointed);
  const last = tiles.some(({ code }) => code === stop) ? stop : tiles[0]?.code;

  /** One stop for the Tab key. The arrow keys go to the neighbors. */
  function move(event: KeyboardEvent, code: string) {
    const from = tiles.find((tile) => tile.code === code);
    if (!from || !event.key.startsWith("Arrow")) return;
    event.preventDefault();
    const next = nextTile(tiles, from, event.key);
    if (next) box.current?.querySelector<HTMLElement>(`[data-tile="${CSS.escape(next.code)}"]`)?.focus();
  }

  return (
    <div className="@container relative">
      <div ref={box} role="group" aria-label={label} onPointerLeave={() => onPoint(undefined)} className="grid auto-rows-fr gap-1 @md:gap-1.5" style={{ gridTemplateColumns: `repeat(${columns}, minmax(0, 1fr))` }}>
        {tiles.map(({ code, column, row }) => {
          const region = regions.get(code);
          const step = region?.step ?? -1;
          const place = picked.indexOf(code);
          const value = region?.value ?? null;
          return (
            <button
              key={code}
              type="button"
              data-tile={code}
              aria-pressed={place >= 0}
              aria-disabled={!region || undefined}
              tabIndex={code === last ? 0 : -1}
              onKeyDown={(event) => move(event, code)}
              onFocus={(event) => {
                setStop(code);
                if (event.currentTarget.matches(":focus-visible")) onPoint(code);
              }}
              onBlur={() => onPoint(undefined)}
              onPointerEnter={() => onPoint(code)}
              onClick={() => onPick(code)}
              className={cn(
                "relative flex aspect-square min-w-0 cursor-pointer flex-col items-center justify-center rounded-sm outline-offset-2 outline-ring transition-[opacity,background-color,color] duration-200 focus-visible:outline-2 motion-reduce:transition-none @md:rounded-md",
                step < 0 && noNumber,
                onlyStep !== undefined && step !== onlyStep && "opacity-25",
                pointed === code && "z-1 ring-2 ring-foreground/60",
                place >= 0 && "z-1 ring-2 ring-foreground",
              )}
              style={{ gridColumn: column + 1, gridRow: row + 1, background: colorOf(step, steps, "tiles") }}
            >
              <span className="text-sm leading-4 font-semibold">{code}</span>
              <span className="sr-only">
                , {region?.name ?? code}, {write(value)}
              </span>
              {value !== null && <span aria-hidden="true" className="text-sm leading-4.5 tabular-nums @max-[22rem]:hidden @md:text-sm">{writeShort(value)}</span>}
              {place >= 0 && <Letter place={place} className="absolute -top-2 -right-2" />}
            </button>
          );
        })}
      </div>
      {shown && (
        <ChartTip
          title={regions.get(shown.code)?.name ?? shown.code}
          rows={[{ value: write(regions.get(shown.code)?.value ?? null), name: measure }]}
          // Beside the tile, on the side with more room.
          transform={
            shown.column < columns / 2
              ? `translate(calc(${((shown.column + 1) / columns) * 100}cqw + 8px), calc(${((shown.row + 0.5) / columns) * 100}cqw - 50%))`
              : `translate(calc(${(shown.column / columns) * 100}cqw - 100% - 8px), calc(${((shown.row + 0.5) / columns) * 100}cqw - 50%))`
          }
        />
      )}
    </div>
  );
}

interface ScaleProps {
  kind: "tiles" | "shapes";
  steps: Step[];
  only?: number;
  onOnly: (step?: number) => void;
  hasGaps: boolean;
  write: (value: number | null) => string;
  writeShort: (value: number) => string;
}

/** What the tones mean. Pressing a step shows only its regions, on the map and in the list. */
export function Scale({ kind, steps, only, onOnly, hasGaps, write, writeShort }: ScaleProps) {
  return (
    <div className="flex items-start gap-4 text-xs text-muted-foreground">
      <div role="group" aria-label="Scale" className="flex min-w-0 flex-1 gap-1">
        {steps.map((step, index) => (
          <button
            key={index}
            type="button"
            aria-pressed={only === index}
            aria-label={`${writeShort(step.from)}, ${write(step.from)} to ${write(step.to)}, ${step.count} ${step.count === 1 ? "region" : "regions"}`}
            onClick={() => onOnly(only === index ? undefined : index)}
            className={cn("group min-w-0 flex-1 cursor-pointer rounded-sm py-1 text-left outline-ring transition-opacity focus-visible:outline-2 motion-reduce:transition-none", only !== undefined && only !== index && "opacity-45 hover:opacity-100")}
          >
            <span className={cn("block h-3 rounded-[4px] ring-foreground transition-shadow group-hover:ring-1", only === index && "ring-2 group-hover:ring-2")} style={{ background: colorOf(index, steps, kind) }} />
            <span className="mt-1.5 block truncate leading-4 tabular-nums">{writeShort(step.from)}</span>
          </button>
        ))}
      </div>
      {hasGaps && (
        <span className="flex shrink-0 flex-col py-1">
          <span className={cn("h-3 w-10 rounded-[4px]", noNumber)} />
          <span className="mt-1.5 leading-4">None</span>
        </span>
      )}
    </div>
  );
}
