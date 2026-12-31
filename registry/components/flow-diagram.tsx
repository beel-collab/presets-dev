"use client";

import { type ComponentProps, type ReactNode, useState } from "react";
import { ChartTable } from "@/components/presets/chart-parts";
import { textWidth, useSize } from "@/components/presets/chart-scale";
import { getLayers, layoutFlow, type Route } from "@/components/presets/flow-diagram-layout";
import { ScrollFade } from "@/components/presets/scroll-fade";
import { cn } from "@/lib/utils";

const words = { from: "From", to: "To", now: "Now", moving: "Moving", idle: "Nothing moving", failed: "Stopped", waits: "Failed" };

export interface FlowNode {
  id: string;
  label: string;
  /** One short line, such as "128 orders today". */
  detail?: string;
  /** A small svg. */
  icon?: ReactNode;
  /** It does not work right now. Say why in detail. */
  failed?: boolean;
}

export interface FlowLink {
  /** The ids of the two boxes. */
  from: string;
  to: string;
  /** What happens on it right now. */
  state?: "moving" | "idle" | "failed";
  /** A few letters on the line, such as "42/min". */
  label?: string;
}

export interface FlowDiagramProps extends Omit<ComponentProps<"figure">, "children" | "onSelect"> {
  /** What it shows, such as "The way of an order". Screen readers say it. */
  label: string;
  nodes: FlowNode[];
  links: FlowLink[];
  /** The id of the box that is open somewhere else on the page. */
  selected?: string;
  /** Makes the boxes buttons. */
  onSelect?: (id: string) => void;
  /** Your own words, such as for another language. */
  names?: Partial<typeof words>;
}

// Something moves only on lines where something really moves. Each line has the same speed.
const css = `
@keyframes flow-diagram-move { to { stroke-dashoffset: -72 } }
[data-slot=flow-diagram] [data-moving] { animation: flow-diagram-move 1.3s linear infinite; }
@media (prefers-reduced-motion: reduce) { [data-slot=flow-diagram] [data-moving] { animation: none } }
`;

const tones = {
  moving: { line: "stroke-primary", tip: "fill-primary", pill: "border-border text-foreground" },
  idle: { line: "stroke-muted-foreground/60", tip: "fill-muted-foreground", pill: "border-border text-muted-foreground" },
  failed: { line: "stroke-destructive", tip: "fill-destructive", pill: "border-transparent bg-red-soft text-red-ink" },
};

/** The width of a box on a phone, so that three fit beside each other. */
const smallest = 80;
/** The space between two boxes in a row, at least. */
const closest = 6;
const rank = ({ state = "idle" }: FlowLink) => ["idle", "moving", "failed"].indexOf(state);

export function FlowDiagram({ label, nodes, links, selected, onSelect, names, className, ...props }: FlowDiagramProps) {
  const text = { ...words, ...names };
  const [pointed, setPointed] = useState<string>();
  const { width, ref: measure } = useSize({ width: 840, height: 300 });

  if (nodes.length === 0) {
    return (
      <figure data-slot="flow-diagram" className={cn("grid h-56 w-full place-items-center text-sm text-muted-foreground", className)} {...props}>
        Nothing here yet
      </figure>
    );
  }

  const ids = nodes.map(({ id }) => id);
  const { layer } = getLayers(ids, links);
  const perLayer = [...layer.values()].reduce<number[]>((counts, at) => Object.assign(counts, { [at]: (counts[at] ?? 0) + 1 }), []);
  const steps = perLayer.length;
  const longest = Math.max(0, ...links.map((link) => textWidth(link.label ?? "")));
  // From left to right when there is room for it, and from top to bottom when there is not.
  const gap = Math.max(longest + 44, 56);
  const isWide = (width - gap * (steps - 1)) / steps >= 136;
  const wideBox = Math.min((width - gap * (steps - 1)) / steps, 200);
  const most = Math.max(...perLayer);
  const tallBox = Math.min(Math.max((width - closest * (most - 1)) / most, smallest), 200);
  const isSmall = !isWide && tallBox < 150;
  const place = ([along, across]: [number, number]) => (isWide ? [along, across] : [across, along]);
  const arrange = (box: { width: number; height: number }, between = closest) =>
    layoutFlow(ids, links, isWide ? { along: box.width, across: box.height, gapAlong: gap, gapAcross: 20 } : { along: box.height, across: box.width, gapAlong: longest ? 80 : 44, gapAcross: between });
  let box = isWide ? { width: wideBox, height: 68 } : { width: tallBox, height: isSmall ? 104 : 68 };
  let layout = arrange(box);
  if (!isWide && layout.across > width) {
    // Lines that go past the boxes need some room too.
    box = { ...box, width: Math.max(box.width - (layout.across - width) / most, smallest) };
    layout = arrange(box);
  }
  // Room that is left goes between the boxes.
  if (!isWide && layout.across < width && layout.most > 1) layout = arrange(box, Math.min(closest + (width - layout.across) / (layout.most - 1), 96));
  const size = isWide ? { width: layout.along, height: layout.across } : { width: layout.across, height: layout.along };
  const hasToScroll = size.width > width + 1;
  // Lines where nothing happens lie below the others.
  const order = links.map((_, index) => index).sort((a, b) => rank(links[a]) - rank(links[b]) || a - b);

  function draw({ points, isBack }: Route) {
    if (isBack) return `M${points.map((point) => place(point).map((number) => number.toFixed(1)).join(" ")).join("L")}`;
    let path = `M${place(points[0]).join(" ")}`;
    for (let index = 1; index < points.length; index++) {
      const [[a, b], [c, d]] = [points[index - 1], points[index]];
      const middle = (a + c) / 2;
      path += `C${[[middle, b], [middle, d], [c, d]].map((point) => place(point as [number, number]).map((number) => number.toFixed(1)).join(" ")).join(" ")}`;
    }
    return path;
  }
  /** A small arrow at the end of a line. */
  function arrow({ points, isBack }: Route) {
    const [x, y] = place(points[points.length - 1]);
    const isAcross = isWide !== isBack;
    const back = isBack ? 1 : -1;
    return isAcross ? `M${x} ${y}l${back * 7} -4.5v9Z` : `M${x} ${y}l-4.5 ${back * 7}h9Z`;
  }
  const count = (side: "from" | "to", id: string) => links.filter((link) => link[side] === id).length;
  /** Where the label of a line goes: its middle, or from top to bottom the end where the lines are apart. */
  function middleOf({ points, isBack }: Route, { from, to }: FlowLink) {
    const [out, into] = [count("from", from), count("to", to)];
    if (!isWide && !isBack && points.length === 2 && out !== into) {
      const at = out > into ? 0.72 : 0.28;
      const [[a, b], [c, d]] = points;
      return place([a + (c - a) * (1.5 * at * (1 - at) + at ** 3), b + (d - b) * (3 * at ** 2 - 2 * at ** 3)]);
    }
    const [first, second] = isBack ? [points[1], points[2]] : points;
    return place([(first[0] + second[0]) / 2, (first[1] + second[1]) / 2]);
  }

  /** Everything before and after a box. */
  function follow(id: string) {
    const found = new Set([id]);
    for (const [near, far] of [["from", "to"], ["to", "from"]] as const) {
      const open = [id];
      const seen = new Set(open);
      while (open.length) {
        const now = open.pop();
        for (const link of links) {
          if (link[near] !== now || seen.has(link[far])) continue;
          seen.add(link[far]).forEach((one) => found.add(one));
          open.push(link[far]);
        }
      }
    }
    return found;
  }
  const way = pointed !== undefined && ids.includes(pointed) ? follow(pointed) : undefined;
  const nameOf = (id: string) => nodes.find((node) => node.id === id)?.label ?? id;
  const faded = "opacity-25";
  const calm = "transition-opacity duration-150 motion-reduce:transition-none";

  return (
    <figure data-slot="flow-diagram" className={cn("w-full min-w-0 text-sm", className)} {...props}>
      <style href="flow-diagram" precedence="default">
        {css}
      </style>
      {/* The flow always goes from left to right. */}
      <div
        dir="ltr"
        {...(hasToScroll && !onSelect && { tabIndex: 0, role: "group", "aria-label": label })}
        data-scroll-fade=""
        className="-m-1 overflow-x-auto rounded-md p-1 outline-ring [scrollbar-width:thin] focus-visible:outline-2"
      >
        <ScrollFade />
        <div ref={measure} className="-mb-px h-px" />
        <div className="relative mx-auto" style={size}>
          <svg width={size.width} height={size.height} className="absolute inset-0 overflow-visible" fill="none" aria-hidden="true">
            {order.map((index) => {
              const link = links[index];
              const route = layout.routes[index];
              if (!route) return null;
              const state = link.state ?? "idle";
              const d = draw(route);
              return (
                <g key={`${link.from} ${link.to} ${index}`} data-link={`${link.from} ${link.to}`} className={cn(calm, way && !(way.has(link.from) && way.has(link.to)) && faded)}>
                  <path d={d} strokeWidth="1.5" strokeLinejoin="round" strokeDasharray={state === "idle" ? "3 5" : undefined} className={cn(tones[state].line, state === "moving" && "opacity-40")} />
                  {state === "moving" && <path data-moving="" d={d} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" strokeDasharray="12 60" className={tones.moving.line} />}
                  <path d={arrow(route)} className={tones[state].tip} />
                </g>
              );
            })}
          </svg>
          {links.map((link, index) => {
            const route = layout.routes[index];
            const state = link.state ?? "idle";
            if (!route || (!link.label && state !== "failed")) return null;
            const [left, top] = middleOf(route, link);
            return (
              <span
                key={`${link.from} ${link.to} ${index}`}
                aria-hidden="true"
                className={cn("pointer-events-none absolute flex h-5 -translate-1/2 items-center gap-1 rounded-full border bg-card px-1.5 text-xs whitespace-nowrap tabular-nums", tones[state].pill, calm, way && !(way.has(link.from) && way.has(link.to)) && faded)}
                style={{ left, top }}
              >
                {state === "failed" && (
                  <svg viewBox="0 0 12 12" className="size-2.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                    <path d="m2 2 8 8M10 2 2 10" />
                  </svg>
                )}
                {link.label}
              </span>
            );
          })}
          <ul aria-label={label}>
            {nodes.map(({ id, label: name, detail, icon, failed }) => {
              const { along, across } = layout.boxes.get(id)!;
              const [left, top] = place([along, across]);
              const Tag = onSelect ? "button" : "div";
              return (
                <li key={id} className="absolute" style={{ left, top, ...box }}>
                  <Tag
                    {...(onSelect && { type: "button" as const, "aria-pressed": selected === id, onClick: () => onSelect(id) })}
                    onPointerEnter={(event: React.PointerEvent) => event.pointerType === "mouse" && setPointed(id)}
                    onPointerLeave={() => setPointed(undefined)}
                    onFocus={(event: React.FocusEvent) => event.currentTarget.matches(":focus-visible") && setPointed(id)}
                    onBlur={() => setPointed(undefined)}
                    className={cn(
                      "flex size-full rounded-lg border bg-card shadow-xs transition-[opacity,border-color,box-shadow] duration-150 motion-reduce:transition-none",
                      isSmall ? "flex-col items-center gap-1.5 px-1 pt-2 text-center" : "items-center gap-2.5 px-3 text-start",
                      failed && "border-destructive",
                      onSelect && "cursor-pointer outline-ring hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 aria-pressed:border-foreground aria-pressed:shadow-md",
                      way && !way.has(id) && faded,
                    )}
                  >
                    {icon && (
                      <span aria-hidden="true" className={cn("grid size-8 shrink-0 place-items-center rounded-md [&_svg]:size-4.5", failed ? "bg-red-soft text-red-ink" : "bg-secondary text-foreground")}>
                        {icon}
                      </span>
                    )}
                    <span className="max-w-full min-w-0">
                      <span className={cn("block font-medium", isSmall ? "line-clamp-2 text-xs leading-4" : "truncate leading-5")}>{name}</span>
                      {(detail || failed) && (
                        <span className={cn("line-clamp-2 text-xs leading-4 text-balance", failed ? "text-destructive" : "text-muted-foreground")}>
                          {failed && <span className={detail ? "sr-only" : undefined}>{text.waits} </span>}
                          {detail}
                        </span>
                      )}
                    </span>
                  </Tag>
                </li>
              );
            })}
          </ul>
        </div>
      </div>
      <ChartTable caption={label} head={[text.from, text.to, text.now]} rows={links.map(({ from, to, state = "idle", label: amount }) => [nameOf(from), nameOf(to), [text[state], amount].filter(Boolean).join(", ")])} />
    </figure>
  );
}
