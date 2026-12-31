"use client";

import { type ComponentProps, type PointerEvent, useEffect, useRef, useState } from "react";
import { type ChartDot, ChartDots, mix } from "@/components/presets/chart-dots";
import { ChartTable, ChartTip, seriesFill, seriesLine, useScrub, useTween } from "@/components/presets/chart-parts";
import { followSankey, layoutSankey, type SankeyLink, type SankeyNode } from "@/components/presets/sankey-layout";
import { ScrollFade } from "@/components/presets/scroll-fade";
import { cn } from "@/lib/utils";

export interface SankeyChartProps extends Omit<ComponentProps<"figure">, "children"> {
  /** What the chart shows, such as "Where customers go". Screen readers say it. */
  label: string;
  /** How much goes from one place to the next. The places come from the names. */
  links: SankeyLink[];
  /** How to write the numbers, with the options of Intl.NumberFormat. */
  format?: Intl.NumberFormatOptions;
  locale?: string;
  /** Small dots move along the chart once when it comes into view, and again each time this number goes up. Without it nothing moves. */
  run?: number;
}

/** The least width of one column, and the height of one row when the chart goes down the page. */
const columnWidth = 120;
const rowHeight = 104;
/** Room above the first row for its names, when the chart goes down the page. */
const headHeight = 40;
/** When the chart goes down the page, the name stands under its bar and the ribbons start under the name. */
const nameHeight = 44;

/** About how wide a text of 12px is. Close enough to know how much room a name needs. */
const textWidth = (text: string) => text.length * 6.6;

const keyOf = ({ from, to }: SankeyLink) => JSON.stringify([from, to]);

export function SankeyChart({ label, links, format, locale = "en-US", run, className, ...props }: SankeyChartProps) {
  const [pointed, setPointed] = useState<string>();
  const plot = useRef<HTMLDivElement>(null);
  const [width, setWidth] = useState(700);
  const measure = useRef<HTMLDivElement>(null);
  const write = new Intl.NumberFormat(locale, format).format;
  const nameWidth = ({ name, value }: { name: string; value: number }) => Math.min(Math.max(textWidth(name), textWidth(write(value))) + 2, 96);
  const wide = layoutSankey(links);
  // Without room for all columns side by side, the ribbons go down the page.
  const down = width < wide.columns * columnWidth;
  const { nodes, ribbons, columns, height: across } = down ? layoutSankey(links, { size: width, room: nameWidth, gap: 6, spare: 1 }) : wide;
  const widest = (at: number) => Math.max(...nodes.filter(({ column }) => column === at).map(nameWidth));
  /** Where a column starts in percent, or a row in pixels. */
  const x = (column: number) => (down ? headHeight + column * rowHeight + Math.max(column - 1, 0) * (nameHeight - 10) : (column / (columns - 1)) * 100);
  const height = down ? x(columns - 1) + 46 : across;
  const writePercent = new Intl.NumberFormat(locale, { style: "percent" }).format;
  const percent = (part: number, whole: number) => (part / whole < 0.005 ? `<${writePercent(0.01)}` : writePercent(part / whole));
  const leaving = (name: string) => ribbons.filter(({ from }) => from === name);
  const coming = (name: string) => ribbons.filter(({ to }) => to === name);
  const sum = (list: SankeyLink[]) => list.reduce((total, { value }) => total + value, 0);

  // The colors follow the order of the data. A place at the end that gets everything from one other place has the color of that place.
  const colors = new Map<string, number>();
  const order = links.flatMap(({ from, to }) => [from, to]);
  for (const { name } of [...nodes].sort((a, b) => a.column - b.column || order.indexOf(a.name) - order.indexOf(b.name))) {
    const from = coming(name);
    colors.set(name, from.length === 1 && leaving(name).length === 0 ? colors.get(from[0].from)! : new Set(colors.values()).size);
  }

  // The chart does not move from one direction to the other, so each has its own numbers.
  const way = down ? "down " : "";
  const target: Record<string, number> = {};
  for (const node of nodes) Object.assign(target, { [`${way}y ${node.name}`]: node.y, [`${way}h ${node.name}`]: node.height });
  for (const ribbon of ribbons) Object.assign(target, { [`${way}s ${keyOf(ribbon)}`]: ribbon.startY, [`${way}e ${keyOf(ribbon)}`]: ribbon.endY, [`${way}w ${keyOf(ribbon)}`]: ribbon.height });
  const now = useTween(target, 400);

  const { active, setActive, slider } = useScrub({
    label,
    count: nodes.length,
    down: !down,
    describe: (index) => {
      const node = nodes[index];
      if (!node) return "";
      const list = (words: string, side: "from" | "to", found: SankeyLink[]) => (found.length ? `, ${words} ${found.map((link) => `${link[side]} ${write(link.value)}`).join(", ")}` : "");
      return `${node.name}: ${write(node.value)}${list("from", "from", coming(node.name))}${list("to", "to", leaving(node.name))}`;
    },
  });

  useEffect(() => {
    const observer = new ResizeObserver(([entry]) => entry.contentRect.width && setWidth(entry.contentRect.width));
    if (measure.current) observer.observe(measure.current);
    return () => observer.disconnect();
  }, []);

  // With many names the chart can scroll sideways, so the place has to come into view when the keyboard moves to it.
  useEffect(() => {
    if (active !== undefined && plot.current?.matches(":focus-visible")) plot.current.querySelector(`[data-node="${active}"]`)?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }, [active]);

  if (ribbons.length === 0) {
    return (
      <figure data-slot="sankey-chart" className={cn("grid h-72 w-full place-items-center text-sm text-muted-foreground", className)} {...props}>
        No numbers yet
      </figure>
    );
  }

  const most = Math.max(...nodes.map(({ value }) => value));
  const columnOf = (name: string) => nodes.find((node) => node.name === name)!.column;
  const node = active === undefined ? undefined : nodes[active];
  // The part of the active place that does not go on. A small rest from adding up fractions does not count.
  const rest = node ? node.value - sum(leaving(node.name)) : 0;
  const ends = node && rest > node.value * 1e-6 ? rest : 0;
  const ribbon = ribbons.find((item) => keyOf(item) === pointed);
  const path = node ? followSankey(ribbons, node.name, node.name) : ribbon ? followSankey(ribbons, ribbon.from, ribbon.to).add(keyOf(ribbon)) : undefined;

  function point(event: PointerEvent<HTMLElement>) {
    const { node: index, link } = (event.target as Element).closest<HTMLElement | SVGElement>("[data-node],[data-link]")?.dataset ?? {};
    setActive(index === undefined ? undefined : Number(index));
    setPointed(link);
  }

  /** Side by side, the name of a place in the middle lies on a ribbon that is thick enough for it: one that leaves, or else one that comes in. */
  function findRibbon({ name, value, column }: SankeyNode) {
    const long = nameWidth({ name, value }) / ((width - widest(0) - widest(columns - 1) - 30) / (columns - 1));
    for (const [side, list] of [["after", leaving(name)], ["before", coming(name)]] as const) {
      if (down || column === 0 || leaving(name).length === 0) return undefined;
      const { startY, endY, height: thick } = list.reduce((a, b) => (b.height > a.height ? b : a));
      // How far the ribbon has bent where the name ends.
      const bend = (side === "after" ? endY - startY : startY - endY) * 2 * long ** 2;
      if (thick >= 38 + Math.abs(bend)) return { side, y: (side === "after" ? startY : endY) + bend / 2 };
    }
  }

  function shape(item: SankeyLink) {
    const [start, end, half] = [now[`${way}s ${keyOf(item)}`], now[`${way}e ${keyOf(item)}`], Math.max(now[`${way}w ${keyOf(item)}`] - 1, 1) / 2];
    const [left, right] = [x(columnOf(item.from)) + (down && columnOf(item.from) > 0 ? nameHeight : 0), x(columnOf(item.to))];
    const middle = (left + right) / 2;
    const at = (along: number, side: number) => (down ? [side, along] : [along, side]).map((number) => number.toFixed(2)).join(" ");
    return `M${at(left, start - half)}C${at(middle, start - half)} ${at(middle, end - half)} ${at(right, end - half)}L${at(right, end + half)}C${at(middle, end + half)} ${at(middle, start + half)} ${at(left, start + half)}Z`;
  }

  /** The dots of one ribbon. A thick ribbon has more of them, and a ribbon further on starts later. */
  function dotsOf(item: (typeof ribbons)[number], place: number): ChartDot[] {
    const [from, to] = [columnOf(item.from), columnOf(item.to)];
    const [left, right] = [x(from) + (down && from > 0 ? nameHeight : 0), x(to)];
    const count = Math.min(Math.max(Math.round((item.value / most) * 40), 1), 14);
    return Array.from({ length: count }, (_, index) => {
      const beside = (mix(index) - 0.5) * Math.max(item.height - 8, 0);
      const frames = Array.from({ length: 11 }, (_, step) => {
        const t = step / 10;
        // The same curve as the ribbon.
        const bend = t * t * (3 - 2 * t);
        const along = left + (right - left) * (1.5 * t * (1 - t) + t ** 3);
        const side = item.startY + (item.endY - item.startY) * bend + beside;
        return { left: `${down ? (side / across) * 100 : along}%`, top: `${down ? along : side}px`, opacity: step === 0 || step === 10 ? 0 : 1 };
      });
      return { key: `${keyOf(item)} ${index}`, look: seriesFill(colors.get(item.from)!), delay: from * 900 + mix(place) * 200 + ((index + mix(index, 0.755) * 0.6) / count) * 900, duration: (to - from) * 1100, frames };
    });
  }

  /** The box sits above its place, or below it near the top. */
  function tipPlace(left: number, top: number, bottom: number) {
    return `translate(calc(${left}cqw - ${left * 0.8}%), ${top > 90 ? `calc(${top}px - 100% - 8px)` : `${bottom + 8}px`})`;
  }

  return (
    <figure data-slot="sankey-chart" className={cn("w-full min-w-0 text-xs", className)} {...props}>
      <div data-scroll-fade="" className="-m-2 overflow-x-auto p-2 [scrollbar-width:thin]">
        <ScrollFade />
        <div ref={measure} className="-mb-px h-px" />
        <div style={{ minWidth: down && across > width ? across : undefined }}>
          <div
            {...slider}
            ref={plot}
            onPointerDown={point}
            onPointerMove={point}
            onPointerLeave={(event) => {
              slider.onPointerLeave(event);
              if (event.pointerType === "mouse") setPointed(undefined);
            }}
            onBlur={() => {
              slider.onBlur();
              setPointed(undefined);
            }}
            // Room for the names before the first column and after the last one.
            style={down ? undefined : { paddingLeft: widest(0) + 12, paddingRight: widest(columns - 1) + 18 }}
            className="rounded-sm outline-ring select-none focus-visible:outline-2 focus-visible:outline-offset-2"
          >
            <div className="relative [container-type:inline-size]" style={{ height }}>
              <svg viewBox={`0 0 ${down ? across : 100} ${height}`} preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible" aria-hidden="true">
                {ribbons.map((item) => (
                  <path
                    key={keyOf(item)}
                    data-link={keyOf(item)}
                    d={shape(item)}
                    className={cn(seriesLine(colors.get(item.from)!).fill, "transition-[fill-opacity] duration-150 motion-reduce:transition-none", path ? (path.has(keyOf(item)) ? "[fill-opacity:0.5]" : "[fill-opacity:0.08]") : "[fill-opacity:0.26]")}
                  />
                ))}
              </svg>
              {/* With other numbers the dots start again. */}
              <ChartDots key={`${way}${links.map(({ value }) => value).join(" ")}`} run={run} dots={ribbons.flatMap(dotsOf)} />
              {nodes.map((item, index) => {
                const { name, value, column } = item;
                const on = findRibbon(item);
                const before = column === 0 || on?.side === "before";
                const middle = now[`${way}y ${name}`] + now[`${way}h ${name}`] / 2;
                return (
                  <div
                    key={name}
                    data-node={index}
                    className={cn("pointer-events-none absolute flex items-center transition-opacity duration-150 motion-reduce:transition-none", down ? (column === 0 ? "flex-col-reverse gap-0.5" : "flex-col *:last:pt-0.5") : before ? "flex-row-reverse gap-1" : "gap-1", path && !path.has(name) && "opacity-30")}
                    style={
                      down
                        ? { left: `${(middle / across) * 100}%`, top: x(column) + (column === 0 ? 6 : 0), transform: `translate(-50%, ${column === 0 ? "-100%" : "0"})` }
                        : { left: `${x(column)}%`, top: middle, height: Math.max(now[`h ${name}`], 32), transform: `translate(${before ? "calc(-100% + 6px)" : "0"}, -50%)` }
                    }
                  >
                    <span className={cn("pointer-events-auto shrink-0 rounded-full", down ? "h-1.5" : "w-1.5", seriesFill(colors.get(name)!))} style={{ [down ? "width" : "height"]: Math.max(now[`${way}h ${name}`], 2) }} />
                    <span
                      aria-hidden="true"
                      className={cn("pointer-events-auto max-w-26 rounded-md px-1 leading-4", down ? "text-center" : cn(before && "text-end", !on && column > 0 && column < columns - 1 && "bg-card/85"))}
                      style={on && { transform: `translateY(${on.y - item.y - item.height / 2}px)` }}
                    >
                      <span className="block truncate font-medium">{name}</span>
                      <span className="block truncate text-foreground/75 tabular-nums">{write(value)}</span>
                    </span>
                  </div>
                );
              })}
              {node && ((ends > 0 && ends < node.value) || node.name.length > 14) && (
                <ChartTip title={node.name} rows={[{ value: write(node.value) }]} note={ends > 0 && ends < node.value ? `${write(ends)} ends here` : undefined} transform={down ? tipPlace(((node.y + node.height / 2) / across) * 100, x(node.column), x(node.column) + 40) : tipPlace(x(node.column), node.y, node.y + node.height)} />
              )}
              {ribbon && !node && (
                <ChartTip
                  title={`${ribbon.from} to ${ribbon.to}`}
                  rows={[{ value: write(ribbon.value) }, ...(leaving(ribbon.from).length > 1 ? [{ value: percent(ribbon.value, sum(leaving(ribbon.from))), name: `of ${ribbon.from}` }] : [])]}
                  transform={
                    down
                      ? tipPlace(((ribbon.startY + ribbon.endY) / 2 / across) * 100, (x(columnOf(ribbon.from)) + x(columnOf(ribbon.to))) / 2, (x(columnOf(ribbon.from)) + x(columnOf(ribbon.to))) / 2)
                      : tipPlace((x(columnOf(ribbon.from)) + x(columnOf(ribbon.to))) / 2, (ribbon.startY + ribbon.endY - ribbon.height) / 2, (ribbon.startY + ribbon.endY + ribbon.height) / 2)
                  }
                />
              )}
            </div>
          </div>
        </div>
      </div>
      <ChartTable caption={label} head={["From", "To", "Amount", "Of what leaves"]} rows={ribbons.map((item) => [item.from, item.to, write(item.value), percent(item.value, sum(leaving(item.from)))])} />
    </figure>
  );
}
