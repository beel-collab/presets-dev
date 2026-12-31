"use client";

import { type ComponentProps, Fragment, type KeyboardEvent, useEffect, useLayoutEffect, useRef, useState } from "react";
import { getShares, writeShare } from "@/components/presets/chart-math";
import { ChartTable, ChartTip, seriesFill, useTween } from "@/components/presets/chart-parts";
import { type Area, layoutTreemap } from "@/components/presets/treemap-layout";
import { cn } from "@/lib/utils";

export interface TreemapPart {
  /** Has to be different from the other parts beside it. */
  label: string;
  /** How much this part is. With parts inside, it is the sum of those. */
  value?: number;
  /** The parts inside this one. People can press it to see them. */
  parts?: TreemapPart[];
}

export interface TreemapProps extends Omit<ComponentProps<"figure">, "children"> {
  /** What the chart shows, such as "Disk space by folder". Screen readers say it. */
  label: string;
  data: TreemapPart[];
  /** The name of the whole, at the start of the path. */
  wholeName?: string;
  /** How to write the numbers, with the options of Intl.NumberFormat. */
  format?: Intl.NumberFormatOptions;
  locale?: string;
}

interface Tile {
  label: string;
  value: number;
  parts?: Tile[];
}

/** Fills in the sums, sorts from large to small and leaves out what has no size. */
function measure(parts: TreemapPart[]): Tile[] {
  return parts
    .map(({ label, value = 0, parts: inside }) => {
      const list = inside?.length ? measure(inside) : undefined;
      return { label, value: list ? list.reduce((sum, part) => sum + part.value, 0) : value, parts: list?.length ? list : undefined };
    })
    .filter(({ value }) => value > 0)
    .sort((a, b) => b.value - a.value);
}

/** The line with the name above the parts inside, and the edge around them. */
const [headLine, edge] = [28, 4];
/** About how wide a text of 12px is. Close enough to know if a name fits. */
const wide = (text: string) => text.length * 6.6;

/** The size stands under the name, or beside it in a low box. */
const room = (name: string, amount: string, { width, height }: { width: number; height: number }) => {
  if (height >= 44 && width >= wide(name.length > amount.length ? name : amount) + 18) return "under";
  return height >= 26 && width >= wide(name + amount) + 26 ? "beside" : undefined;
};

/** Close to squares first. Wider boxes come next, because they have more room for a name. */
const squeezes = [1, 0.8, 0.6, 0.5, 0.4, 0.3];

const placeOf = ({ x, y, width, height }: Area) => ({ left: `${x}%`, top: `${y}%`, width: `${width}%`, height: `${height}%` });

export function Treemap({ label, data, wholeName = "All", format, locale = "en-US", className, ...props }: TreemapProps) {
  const [path, setPath] = useState<string[]>([]);
  /** The level people just came from. It stays for the length of the zoom. */
  const [before, setBefore] = useState<string[]>();
  const [size, setSize] = useState({ width: 640, height: 320 });
  const box = useRef<HTMLDivElement>(null);
  const layer = useRef<HTMLDivElement>(null);
  const old = useRef<HTMLDivElement>(null);
  const focusOn = useRef<string>(undefined);

  const whole = measure(data);
  const levelAt = (names: string[]) => {
    let level: Tile[] | undefined = whole;
    for (const name of names) level = level?.find((part) => part.label === name)?.parts;
    return level;
  };
  // When new data has no such part anymore, the way leads back to what is still there.
  let here = path;
  while (here.length && !levelAt(here)) here = here.slice(0, -1);
  const level = levelAt(here)!;
  const total = level.reduce((sum, { value }) => sum + value, 0);
  const write = new Intl.NumberFormat(locale, format).format;

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => {
      const { width, height } = entry.contentRect;
      if (width && height) setSize({ width, height });
    });
    if (box.current) observer.observe(box.current);
    return () => observer.disconnect();
  }, []);

  function go(to: string[]) {
    if (to.length === here.length) return;
    const deeper = to.length > here.length;
    // The keyboard continues at the first part inside, or at the part people came out of.
    focusOn.current = deeper ? levelAt(to)?.[0]?.label : here[to.length];
    setPath(to);
    setBefore(matchMedia("(prefers-reduced-motion: reduce)").matches ? undefined : here);
  }

  // The zoom: the pressed part grows until it is the whole box, and the level around it grows with it. The way back is the same in reverse.
  useLayoutEffect(() => {
    if (focusOn.current !== undefined) {
      const tiles = [...(layer.current?.querySelectorAll<HTMLElement>("[data-tile]") ?? [])];
      tiles.find((tile) => tile.dataset.tile === focusOn.current)?.focus({ preventScroll: true });
      focusOn.current = undefined;
    }
    if (!before || !layer.current || !old.current) return;
    const deeper = path.length > before.length;
    const [outer, inner] = deeper ? [old.current, layer.current] : [layer.current, old.current];
    const name = (deeper ? path : before)[Math.min(path.length, before.length)];
    const tile = [...outer.querySelectorAll<HTMLElement>("[data-tile]")].find((element) => element.dataset.tile === name);
    if (!tile) return;
    const [x, y, w, h] = [tile.offsetLeft, tile.offsetTop, tile.offsetWidth / outer.offsetWidth, tile.offsetHeight / outer.offsetHeight];
    const small = { transform: `translate(${x}px, ${y}px) scale(${w}, ${h})` };
    const large = { transform: `scale(${1 / w}, ${1 / h}) translate(${-x}px, ${-y}px)` };
    const none = { transform: "none" };
    const timing: KeyframeAnimationOptions = { duration: 320, easing: "cubic-bezier(0.16,1,0.3,1)", fill: "both" };
    const running = [
      outer.animate(deeper ? [none, large] : [large, none], timing),
      inner.animate(deeper ? [{ ...small, opacity: 0 }, { opacity: 1, offset: 0.3 }, { ...none, opacity: 1 }] : [{ ...none, opacity: 1 }, { opacity: 1, offset: 0.4 }, { ...small, opacity: 0 }], timing),
    ];
    running[0].onfinish = () => setBefore(undefined);
    return () => running.forEach((animation) => animation.cancel());
  }, [path, before]);

  if (whole.length === 0) {
    return (
      <figure data-slot="treemap" className={cn("grid h-80 w-full place-items-center text-sm text-muted-foreground", className)} {...props}>
        No numbers yet
      </figure>
    );
  }

  const rows = (parts: Tile[], names: string[]): string[][] => {
    const all = whole.reduce((sum, { value }) => sum + value, 0);
    return parts.flatMap((part) => {
      const way = [...names, part.label];
      return [[way.join(", "), write(part.value), writeShare(Math.round((part.value / all) * 100), part.value, locale)], ...(part.parts ? rows(part.parts, way) : [])];
    });
  };
  /** Everything inside a part keeps the color of that part. */
  const toneOf = ([first]: string[]) => (first === undefined ? undefined : whole.findIndex((part) => part.label === first));
  const shared = { size, write, locale, zooming: before !== undefined };
  const outside = before && (levelAt(before) ?? undefined);

  return (
    <figure data-slot="treemap" className={cn("flex h-80 w-full flex-col text-xs", className)} {...props}>
      <div className="mb-2 flex min-h-7 items-center justify-between gap-4">
        <nav aria-label={`Path in ${label}`} className="min-w-0">
          <ol className="flex min-w-0 items-center text-sm">
            {[wholeName, ...here].map((name, index) => (
              <li key={index} className={cn("flex min-w-0 items-center", index < here.length && "shrink-0")}>
                {index > 0 && (
                  <span aria-hidden="true" className="text-muted-foreground">
                    /
                  </span>
                )}
                {index < here.length ? (
                  <button
                    type="button"
                    onClick={() => go(here.slice(0, index))}
                    className="h-7 max-w-40 cursor-pointer truncate rounded-(--radius-button) px-2 text-muted-foreground outline-ring transition-colors first:-ml-2 hover:text-foreground focus-visible:outline-2"
                  >
                    {name}
                  </button>
                ) : (
                  <span aria-current="page" className={cn("truncate font-medium", index > 0 && "px-2")}>
                    {name}
                  </span>
                )}
              </li>
            ))}
          </ol>
        </nav>
        <span className="shrink-0 text-base font-semibold tabular-nums">{write(total)}</span>
      </div>
      <div ref={box} role="group" aria-label={label} onKeyDown={(event) => event.key === "Escape" && here.length > 0 && go(here.slice(0, -1))} className="relative -m-[1.5px] min-h-0 flex-1">
        {/* Only the zoom is cut off at the edge. The number box and the focus ring may stick out. */}
        <div className={cn("absolute inset-0 [container-type:size]", before && "overflow-hidden")}>
          {outside && (
            <div ref={old} key={`old ${before.join("/")}`} inert className={cn("absolute inset-0 origin-top-left", before.length > path.length && "z-10")}>
              <Level tiles={outside} tone={toneOf(before)} {...shared} />
            </div>
          )}
          <div ref={layer} key={here.join("/")} className="absolute inset-0 origin-top-left">
            <Level tiles={level} tone={toneOf(here)} {...shared} onOpen={(name) => go([...here, name])} />
          </div>
        </div>
      </div>
      <p role="status" className="sr-only">
        {here.length > 0 && `${here[here.length - 1]}, ${write(total)}, ${level.length} ${level.length === 1 ? "part" : "parts"} inside`}
      </p>
      <ChartTable caption={label} head={["Part", "Amount", "Share of all"]} rows={rows(whole, [])} />
    </figure>
  );
}

interface LevelProps {
  tiles: Tile[];
  /** The color of all parts. Without it, each part has its own. */
  tone?: number;
  size: { width: number; height: number };
  write: (value: number) => string;
  locale: string;
  /** Text would be stretched during the zoom, so it comes back at the end. */
  zooming: boolean;
  onOpen?: (label: string) => void;
}

function Level({ tiles, tone, size, write, locale, zooming, onOpen }: LevelProps) {
  const [active, setActive] = useState<number>();
  /** The part inside that people point at. */
  const [within, setWithin] = useState<number>();
  const [stop, setStop] = useState(0);
  const layouts = squeezes.map((squeeze) => layoutTreemap(tiles.map(({ value }) => value), size.width * squeeze, size.height));
  const fits = (all: Area[]) => all.every((area, index) => room(tiles[index].label, write(tiles[index].value), { width: (area.width / 100) * size.width - 9, height: (area.height / 100) * size.height - 3 }));
  const areas = layouts.find(fits) ?? layouts[0];
  const shares = getShares(tiles.map(({ value }) => value));

  const target: Record<string, number> = {};
  areas.forEach((area, index) => Object.entries(area).forEach(([side, number]) => (target[`${tiles[index].label} ${side}`] = number)));
  const now = useTween(target);

  /** One stop for the tab key. The arrow keys go from the largest part to the smallest. */
  function move(event: KeyboardEvent<HTMLElement>, index: number) {
    const last = tiles.length - 1;
    const next = { ArrowRight: index + 1, ArrowDown: index + 1, ArrowLeft: index - 1, ArrowUp: index - 1, Home: 0, End: last }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    const list = event.currentTarget.parentElement?.querySelectorAll<HTMLElement>(":scope > [data-tile]");
    list?.[Math.min(Math.max(next, 0), last)]?.focus();
  }

  /** How large a part is, without the gap around it. */
  const pixels = (index: number) => ({ width: (areas[index].width / 100) * size.width - 3, height: (areas[index].height / 100) * size.height - 3 });
  /** The places of the parts inside. Every box has a name, only a tiny sliver has none. Small parts share a box, and without room for that the part stays plain. */
  const split = (index: number) => {
    const { label, value, parts } = tiles[index];
    const { width, height } = pixels(index);
    const [across, down] = [width - 2 * edge, height - headLine - edge];
    if (!parts || across < 40 || down < 24 || width < wide(label + write(value)) + 36) return undefined;
    for (let kept = parts.length; kept > 0; kept--) {
      const small = parts.slice(kept);
      const shared = { label: `${small.length} more`, value: small.reduce((sum, part) => sum + part.value, 0) };
      // One part alone keeps its name, and the box of the small ones must not become the largest.
      if (small.length === 1 || shared.value > parts[0].value) continue;
      const list = small.length ? [...parts.slice(0, kept), shared] : parts;
      for (const squeeze of squeezes) {
        const cells = layoutTreemap(list.map((part) => part.value), across * squeeze, down).map((area, at) => {
          const [part, box] = [list[at], { width: (area.width / 100) * across, height: (area.height / 100) * down }];
          return { part, area, text: room(part.label, write(part.value), box) };
        });
        if (cells.every(({ part, text }) => text || part.value < value * 0.02)) return cells;
      }
    }
    return undefined;
  };
  const shown = active === undefined ? undefined : tiles[active];
  const pointed = within === undefined ? undefined : shown?.parts?.[within];
  const share = (value: number, index: number) => writeShare(pointed ? Math.round((value / tiles.reduce((sum, tile) => sum + tile.value, 0)) * 100) : shares[index], value, locale);
  const text = (index: number) => `${write(tiles[index].value)}, ${writeShare(shares[index], tiles[index].value, locale)}`;
  const calm = "transition-opacity duration-150 motion-reduce:transition-none";
  const words = cn("absolute inset-x-0 top-0", zooming ? "opacity-0" : calm);

  return (
    <>
      {tiles.map(({ label, value, parts }, index) => {
        const Tag = parts ? "button" : "div";
        const { width, height } = pixels(index);
        const inside = split(index);
        // The first color is gray. On the largest part it would look switched off, so it comes last.
        const fill = seriesFill((tone ?? index) + 1);
        const place = placeOf({ x: now[`${label} x`], y: now[`${label} y`], width: now[`${label} width`], height: now[`${label} height`] });
        return (
          <Fragment key={label}>
            <Tag
              {...(parts ? { type: "button" as const, onClick: () => onOpen?.(label) } : { role: "img" })}
              data-tile={label}
              tabIndex={index === Math.min(stop, tiles.length - 1) ? 0 : -1}
              aria-label={`${label} ${text(index)}${parts ? `, ${parts.length} ${parts.length === 1 ? "part" : "parts"} inside` : ""}`}
              onKeyDown={(event: KeyboardEvent<HTMLElement>) => move(event, index)}
              onFocus={(event) => {
                setStop(index);
                if (event.currentTarget.matches(":focus-visible")) setActive(index);
              }}
              onBlur={() => setActive(undefined)}
              onPointerEnter={() => setActive(index)}
              onPointerLeave={(event) => {
                setWithin(undefined);
                if (event.pointerType === "mouse") setActive(undefined);
              }}
              className={cn("group/tile absolute block text-start outline-none", parts && "cursor-pointer")}
              style={place}
            >
              <span className="absolute inset-[1.5px] overflow-hidden rounded-sm bg-card outline-ring group-focus-visible/tile:outline-2 group-focus-visible/tile:-outline-offset-2">
                <span className={cn("absolute inset-0", calm, fill, inside ? "opacity-12" : active === index ? "opacity-36" : "opacity-22")} />
                {inside ? (
                  <>
                    <span className={cn(words, "flex items-center justify-between gap-2 px-2.5")} style={{ height: headLine }}>
                      <span className="truncate font-semibold">{label}</span>{" "}
                      <span className="shrink-0 tabular-nums">{write(value)}</span>
                    </span>
                    <span aria-hidden="true" className="absolute" style={{ inset: `${headLine}px ${edge}px ${edge}px` }}>
                      {inside.map((cell, at) => (
                        <span key={cell.part.label} data-inside={cell.part.label} className="absolute" style={placeOf(cell.area)} onPointerEnter={() => setWithin(at)} onPointerLeave={() => setWithin(undefined)}>
                          <span className={cn("absolute inset-px rounded-sm", calm, fill, active === index && (within ?? at) === at ? "opacity-32" : "opacity-18")} />
                        </span>
                      ))}
                    </span>
                  </>
                ) : (
                  width >= Math.min(wide(label) + 16, 60) &&
                  height >= 28 && (
                    <span className={cn(words, "px-2.5 py-1.5 leading-4", room(label, write(value), { width: width - 6, height }) === "beside" && "flex justify-between gap-2")}>
                      <span className="block truncate font-semibold">{label}</span>{" "}
                      {(height >= 46 || room(label, write(value), { width: width - 6, height })) && <span className="block truncate text-foreground/90 tabular-nums">{write(value)}</span>}
                    </span>
                  )
                )}
              </span>
            </Tag>
            {/* Beside the button, so the names of the parts inside are not part of its own name. */}
            {inside && (
              <span aria-hidden="true" className="pointer-events-none absolute" style={place}>
                <span className="absolute" style={{ inset: `${headLine + 1.5}px ${edge + 1.5}px ${edge + 1.5}px` }}>
                  {inside.map(({ part, area, text }) => (
                    <span key={part.label} className="absolute" style={placeOf(area)}>
                      {text && (
                        <span data-name={part.label} className={cn(words, "flex px-2 py-1.5 leading-4", text === "under" ? "flex-col" : "justify-between gap-2")}>
                          <span className="truncate">{part.label}</span>
                          <span className="shrink-0 text-foreground/90 tabular-nums">{write(part.value)}</span>
                        </span>
                      )}
                    </span>
                  ))}
                </span>
              </span>
            )}
          </Fragment>
        );
      })}
      {active !== undefined && shown && !zooming && (
        <ChartTip
          title={pointed ? `${shown.label}, ${pointed.label}` : shown.label}
          rows={[{ value: write((pointed ?? shown).value) }, { value: share((pointed ?? shown).value, active), name: "of what is shown" }]}
          note={shown.parts && `Press to see ${shown.parts.length} ${shown.parts.length === 1 ? "part" : "parts"}`}
          transform={tipPlace(areas[active])}
        />
      )}
    </>
  );
}

/** Beside the part where there is room, so its name stays free. The box never leaves the chart. */
function tipPlace({ x, y, width, height }: Area) {
  const middle = Math.min(Math.max(y + height / 2, 0), 100);
  const across = x + width <= 70 ? `calc(${x + width}cqw + 6px)` : x >= 30 ? `calc(${x}cqw - 100% - 6px)` : "calc(50cqw - 50%)";
  return `translate(${across}, calc(${middle}cqh - ${middle}%))`;
}
