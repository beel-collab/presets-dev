"use client";

import { type ComponentProps, type CSSProperties, useId, useLayoutEffect, useRef, useState } from "react";
import { getShares, writeShare } from "@/components/presets/chart-math";
import { ChartTable, useTween } from "@/components/presets/chart-parts";
import { textWidth, useSize } from "@/components/presets/chart-scale";
import { flatten, keyOf, nameLine, outwardLine, piece, placeParts, type Slice, type SunburstPart } from "@/components/presets/sunburst-chart-shape";
import { cn } from "@/lib/utils";

export type { SunburstPart };

export interface SunburstChartProps extends Omit<ComponentProps<"figure">, "children"> {
  /** What the chart shows, such as "Costs in November". Screen readers say it. */
  label: string;
  /** The parts, in the order to draw them. Large to small reads best. */
  data: SunburstPart[];
  /** The name of the whole, at the start of the path. */
  wholeName?: string;
  /** How many levels are drawn at once. A third one is thin and shows no names. */
  rings?: 1 | 2 | 3;
  /** How to write the numbers, with the options of Intl.NumberFormat. */
  format?: Intl.NumberFormatOptions;
  locale?: string;
}

const strengths = ["[fill-opacity:0.46] dark:[fill-opacity:1]", "[fill-opacity:0.34] dark:[fill-opacity:0.76]", "[fill-opacity:0.26] dark:[fill-opacity:0.56]"];
/** On a dark card pale colors would sink in. There every color gets the same middle brightness, so white names can be read on it. */
const tones = Array.from({ length: 6 }, (_, index) => ({ "--tone": `var(--chart-${index + 1})` }) as CSSProperties);
/** How far out a ring starts, counted in rings. The third one is thinner and has no names, so the first two have more room for theirs. */
const reach = (ring: number) => Math.min(ring, 2) + Math.max(ring - 2, 0) * 0.55;
const calm = "transition-opacity duration-150 motion-reduce:transition-none";

export function SunburstChart({ label, data, wholeName = "All", rings: most = 2, format, locale = "en-US", className, ...props }: SunburstChartProps) {
  const [path, setPath] = useState<string[]>([]);
  const [pointed, setPointed] = useState<string>();
  const figure = useRef<HTMLElement>(null);
  const focusOn = useRef<string>(undefined);
  const id = useId();
  const { width: size, ref: measure } = useSize({ width: 352, height: 352 });

  const parts = placeParts(data);
  const all = flatten(parts);
  const find = (names: string[]) => all.find(({ key }) => key === keyOf(names));
  // When new data has no such part anymore, the way leads back to what is still there.
  let here = path;
  while (here.length && !find(here)?.parts.length) here = here.slice(0, -1);
  const open = find(here);
  const level = open?.parts ?? parts;
  const total = level.reduce((sum, { value }) => sum + value, 0);
  const shares = getShares(level.map(({ value }) => value));

  const target: Record<string, number> = { from: open?.start ?? 0, to: open?.end ?? 1, depth: here.length, rings: Math.min(1 + Math.max(0, ...level.map(({ inside }) => inside)), most) };
  for (const { key, start, end } of all) Object.assign(target, { [`${key} start`]: start, [`${key} end`]: end });
  const now = useTween(target, 420);

  useLayoutEffect(() => {
    if (focusOn.current === undefined) return;
    const buttons = [...(figure.current?.querySelectorAll<HTMLElement>("[data-part]") ?? [])];
    const next = buttons.find((button) => button.dataset.part === focusOn.current) ?? figure.current?.querySelector<HTMLElement>("[data-back]") ?? buttons[0];
    next?.focus({ preventScroll: true });
    focusOn.current = undefined;
  }, [path]);

  if (parts.length === 0) {
    return (
      <figure data-slot="sunburst-chart" className={cn("grid h-80 w-full place-items-center text-sm text-muted-foreground", className)} {...props}>
        <div className="grid size-64 place-items-center rounded-full border-[40px] border-muted">No numbers yet</div>
      </figure>
    );
  }

  const write = new Intl.NumberFormat(locale, format).format;
  const short = new Intl.NumberFormat(locale, { ...format, notation: "compact", minimumFractionDigits: 0, maximumFractionDigits: 1 }).format;
  const radius = size / 2;
  const hole = radius * 0.36;
  /** The amount in the middle, short when it would touch the ring. */
  const fit = (value: number) => (textWidth(write(value)) * 1.9 > hole * 2 - 14 ? short(value) : write(value));

  /** With the keyboard, it goes on at the first part inside, or at the part people came out of. */
  function go(to: string[], isFocused: boolean) {
    if (keyOf(to) === keyOf(here)) return;
    if (isFocused) focusOn.current = keyOf(to.length > here.length ? (find(to)?.parts.find((part) => part.parts.length)?.path ?? []) : here.slice(0, to.length + 1));
    setPath(to);
    setPointed(undefined);
  }

  const thick = (radius - hole) / reach(now.rings);
  const turn = (place: number) => Math.min(Math.max((place - now.from) / (now.to - now.from), 0), 1);
  const drawn = all.flatMap((slice) => {
    const ring = slice.path.length - 1 - now.depth;
    const [from, to] = [turn(now[`${slice.key} start`]), turn(now[`${slice.key} end`])];
    // Rings slide out of the center and past the edge while the level changes.
    const [inner, outer] = [hole + reach(Math.max(ring, 0)) * thick, hole + reach(Math.max(Math.min(ring + 1, now.rings), 0)) * thick];
    if (outer - inner < 0.5 || (to - from) * outer * 6.28 < 0.4) return [];
    return [{ ...slice, ring, from, to, inner: inner + 0.75, outer: outer - 0.75 }];
  });
  const isStill = now.depth === here.length && now.from === target.from && now.to === target.to;

  const shown = all.find(({ key }) => key === pointed);
  const isOnWay = ({ path: names }: Slice) => !shown || names.every((name, index) => shown.path[index] === name) || shown.path.every((name, index) => names[index] === name);
  const middle = shown ?? { label: open?.label ?? wholeName, value: total };
  const upName = here.length > 1 ? here[here.length - 2] : wholeName;

  const words = (
    <>
      <span className="text-xl leading-none font-semibold @xs:text-2xl tracking-tight text-foreground tabular-nums">{fit(middle.value)}</span>
      <span className="line-clamp-2 max-w-full text-sm leading-4.5 text-foreground">{middle.label}</span>
      {shown && <span className="text-sm leading-none text-muted-foreground tabular-nums">{writeShare(Math.round((shown.value / total) * 100), shown.value, locale)}</span>}
    </>
  );
  const center = "absolute inset-[32%] flex flex-col items-center justify-center gap-1.5 rounded-full px-2 text-center";

  return (
    <figure
      ref={figure}
      data-slot="sunburst-chart"
      className={cn("@container w-full text-sm", className)}
      onKeyDown={(event) => event.key === "Escape" && here.length > 0 && go(here.slice(0, -1), true)}
      {...props}
    >
      <div className="flex flex-col items-center gap-6 @xl:flex-row @xl:gap-10">
        <div ref={measure} onPointerLeave={() => setPointed(undefined)} className="relative aspect-square w-full max-w-88 shrink-0">
          <svg viewBox={`${-radius} ${-radius} ${size} ${size}`} className="absolute inset-0 size-full" aria-hidden="true">
            {drawn.map((slice) => {
              const { key, ring, from, to, inner, outer } = slice;
              const goal = slice.parts.length ? slice.path : slice.path.slice(0, -1);
              return (
                <path
                  key={key}
                  data-slice={slice.label}
                  d={piece(from, to, inner, outer)}
                  style={tones[slice.tone % tones.length]}
                  onPointerEnter={(event) => event.pointerType === "mouse" && setPointed(key)}
                  onClick={() => go(goal, false)}
                  className={cn("fill-(--tone) dark:fill-[oklch(from_var(--tone)_0.54_calc(c*0.85)_h)]", strengths[Math.min(Math.max(Math.round(ring), 0), 2)], "transition-[fill-opacity,opacity] duration-150 motion-reduce:transition-none", !isOnWay(slice) && "opacity-35", goal.length > here.length && "cursor-pointer")}
                />
              );
            })}
            {/* Names come back when the rings stand still. A name is shown whole or not at all. The third ring says its names when people point at it. */}
            {isStill &&
              drawn.map((slice, index) => {
                const { key, ring, from, to, inner, outer, label: name } = slice;
                const line = (inner + outer) / 2;
                const turns = (to - from) * 2 * Math.PI;
                const isWide = outer - inner >= 18 && turns * (line - 2) >= textWidth(name) + 8;
                if (ring > 1 || (!isWide && (turns * inner < 15 || outer - inner < textWidth(name)))) return null;
                return (
                  <g key={key} className={cn("pointer-events-none starting:opacity-0", calm, !isOnWay(slice) && "opacity-35")}>
                    <path id={`${id} ${index}`} d={isWide ? nameLine(from, to, line) : outwardLine(from, to, inner, outer)} fill="none" />
                    <text className="fill-foreground text-xs font-medium" textAnchor="middle">
                      <textPath href={`#${id} ${index}`} startOffset="50%">
                        {name}
                      </textPath>
                    </text>
                  </g>
                );
              })}
          </svg>
          {open ? (
            <button type="button" data-back aria-label={`Back to ${upName}`} onClick={(event) => go(here.slice(0, -1), event.detail === 0)} className={cn(center, "group/back cursor-pointer outline-ring transition-colors hover:bg-accent focus-visible:outline-2")}>
              <svg viewBox="0 0 24 24" className="size-4 text-muted-foreground" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                <path d="M12 19V5m-6 6 6-6 6 6" />
              </svg>
              {words}
            </button>
          ) : (
            <div aria-hidden="true" className={cn(center, "pointer-events-none")}>
              {words}
            </div>
          )}
        </div>

        <div className="w-full min-w-0 @xl:flex-1">
          <nav aria-label={`Path in ${label}`} className="mb-2">
            <ol className="flex min-w-0 flex-wrap items-center">
              {[wholeName, ...here].map((name, index) => (
                <li key={index} className="flex min-w-0 items-center">
                  {index > 0 && (
                    <span aria-hidden="true" className="text-muted-foreground">
                      /
                    </span>
                  )}
                  {index < here.length ? (
                    <button type="button" onClick={(event) => go(here.slice(0, index), event.detail === 0)} className={cn("h-7 max-w-40 cursor-pointer truncate rounded-(--radius-button) px-2 text-muted-foreground outline-ring transition-colors hover:text-foreground focus-visible:outline-2")}>
                      {name}
                    </button>
                  ) : (
                    <span aria-current="page" className="truncate px-2 leading-7 font-medium">
                      {name}
                    </span>
                  )}
                </li>
              ))}
            </ol>
          </nav>
          <ul key={keyOf(here)} aria-label={label} className="max-h-76 overflow-y-auto transition-opacity duration-300 [scrollbar-width:thin] motion-reduce:transition-none starting:opacity-0">
            {level.map((slice, index) => {
              const isOpenable = slice.parts.length > 0;
              const Tag = isOpenable ? "button" : "div";
              return (
                <li key={slice.key}>
                  <Tag
                    {...(isOpenable && { type: "button" as const, "data-part": slice.key, onClick: (event: React.MouseEvent) => go(slice.path, event.detail === 0) })}
                    onPointerEnter={() => setPointed(slice.key)}
                    onPointerLeave={() => setPointed(undefined)}
                    onFocus={(event: React.FocusEvent) => event.currentTarget.matches(":focus-visible") && setPointed(slice.key)}
                    onBlur={() => setPointed(undefined)}
                    className={cn(
                      "flex w-full items-center gap-2.5 rounded-md px-2 py-2 text-start transition-[opacity,background-color] duration-150 motion-reduce:transition-none",
                      isOpenable && "cursor-pointer outline-ring hover:bg-accent focus-visible:outline-2 focus-visible:-outline-offset-2",
                      shown && shown.path[here.length] !== slice.label && "opacity-40",
                    )}
                  >
                    <span aria-hidden="true" style={tones[slice.tone % tones.length]} className="size-2.5 shrink-0 rounded-[3px] bg-(--tone) opacity-46 dark:bg-[oklch(from_var(--tone)_0.54_calc(c*0.85)_h)] dark:opacity-100" />
                    <span className="min-w-0 flex-1 truncate">{slice.label}</span>
                    <span className="tabular-nums">{write(slice.value)}</span>
                    <span className="min-w-9 text-end text-muted-foreground tabular-nums">{writeShare(shares[index], slice.value, locale)}</span>
                    <svg viewBox="0 0 24 24" className={cn("size-3.5 shrink-0 text-muted-foreground rtl:rotate-180", !isOpenable && "invisible")} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="m9 5 7 7-7 7" />
                    </svg>
                  </Tag>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
      <p role="status" className="sr-only">
        {open && `${open.label}, ${write(total)}, ${level.length} ${level.length === 1 ? "part" : "parts"} inside`}
      </p>
      <ChartTable
        caption={label}
        head={["Part", "Amount", "Share of all"]}
        rows={all.map(({ path: names, value }) => [names.join(", "), write(value), writeShare(Math.round((value / parts.reduce((sum, part) => sum + part.value, 0)) * 100), value, locale)])}
      />
    </figure>
  );
}
