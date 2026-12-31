"use client";

import { type KeyboardEvent, type Ref, useContext, useEffect, useImperativeHandle, useLayoutEffect, useRef, useState } from "react";
import { Avatar } from "@/components/presets/avatar";
import { RoadmapBar } from "@/components/presets/roadmap-bar";
import { type Draft, useBarDrag } from "@/components/presets/roadmap-drag";
import { linkPath, ticksOf } from "@/components/presets/roadmap-lines";
import { findClashes, groupLooks, groups, isLate, type Plan, type Spans, spansOf, writeDay, writeList } from "@/components/presets/roadmap-plan";
import { RoadmapContext } from "@/components/presets/roadmap-state";
import { cn } from "@/lib/utils";

/** What the page can ask the chart to do. */
export interface ChartActions {
  /** Changes the width of a day. The day in the middle stays in the middle. */
  zoom: (day: number) => void;
  goTo: (day: number) => void;
  show: (id: string) => void;
  /** Shows a bar and gives it the focus. */
  focus: (id: string) => void;
}

export interface RoadmapChartProps {
  plans: Plan[];
  /** The width of a day in pixels. */
  day: number;
  onDayChange: (day: number) => void;
  folded: string[];
  onFold: (group: string) => void;
  selected?: string;
  unsaved: string[];
  actions: Ref<ChartActions>;
  onOpen: (id: string) => void;
  onMove: (id: string, spans: Spans) => void;
  onLink: (from: string, to: string) => void;
  onLift: (draft: Draft) => void;
  onStep: (draft: Draft) => void;
  onCancel: (id: string) => void;
  className?: string;
}

const rowHeight = 38;
const headHeight = 38;
export const [leastDay, mostDay] = [2, 40];

// As a real length, the width of a day can change smoothly, and every bar follows it.
const css = `
@property --roadmap-day { syntax: "<length>"; inherits: true; initial-value: 7px; }
[data-zooming] { transition: --roadmap-day 320ms cubic-bezier(0.16, 1, 0.3, 1); }
@media (prefers-reduced-motion: reduce) { [data-zooming] { transition: none; } }
`;

export function RoadmapChart({ plans, day, onDayChange, folded, onFold, selected, unsaved, actions, onOpen, onMove, onLink, onLift, onStep, onCancel, className }: RoadmapChartProps) {
  const { now } = useContext(RoadmapContext);
  const scroller = useRef<HTMLDivElement>(null);
  const corner = useRef<HTMLDivElement>(null);
  /** The day that must not move while the zoom changes, and where it is. */
  const anchor = useRef<{ day: number; at: number }>(undefined);
  const [isZooming, setIsZooming] = useState(false);
  const [tabStop, setTabStop] = useState<string>();
  const [hovered, setHovered] = useState<string>();

  const spans = spansOf(plans);
  const names = () => corner.current?.offsetWidth ?? 0;
  const { draft, onPointerDown, onKeyDown, onBlur, isAfterDrag } = useBarDrag({ scroller, plans, spans, day, names, onLift, onStep, onCancel, onLink, onDrop: onMove });
  const shown = draft?.spans ?? spans;

  // The chart starts a little before the first plan, and goes on for a while after the last one.
  const origin = Math.min(now, ...[...spans.values()].map(({ from }) => from)) - 3;
  const last = Math.max(now, ...[...shown.values()].map(({ to }) => to));
  const total = Math.max(last - origin + 45, Math.ceil(1900 / day));

  // Where every row is. The lines need it, and it saves measuring.
  const tops = new Map<string, number>();
  let height = 0;
  const sections = groups
    .map((group) => ({ group, isFolded: folded.includes(group), rows: plans.filter((plan) => plan.group === group) }))
    .filter(({ rows }) => rows.length > 0);
  for (const { rows, isFolded } of sections) {
    height += headHeight;
    for (const { id } of isFolded ? [] : rows) {
      tops.set(id, height);
      height += rowHeight;
    }
  }
  const visible = sections.flatMap(({ rows, isFolded }) => (isFolded ? [] : rows));
  const stop = visible.some(({ id }) => id === tabStop) ? tabStop : visible[0]?.id;
  const clashes = findClashes(plans, shown);
  const lit = draft?.id ?? hovered ?? selected;
  const { major, minor } = ticksOf(origin, total, day);

  const barOf = (id: string) => scroller.current?.querySelector<HTMLElement>(`[data-bar="${CSS.escape(id)}"]`);

  function focusBar(id: string) {
    const bar = barOf(id);
    bar?.scrollIntoView({ inline: "nearest", block: "nearest" });
    bar?.querySelector<HTMLElement>("[data-bar-button]")?.focus({ preventScroll: true });
  }

  function zoomTo(next: number, at: number, isSmooth: boolean) {
    const box = scroller.current;
    if (!box || next === day) return;
    anchor.current = { day: (box.scrollLeft + at) / day, at };
    setIsZooming(isSmooth);
    onDayChange(next);
  }

  // Every frame of the zoom, the day under the pointer (or in the middle) goes back to where it was.
  useLayoutEffect(() => {
    const box = scroller.current;
    const fixed = anchor.current;
    if (!box || !fixed) return;
    let frame = 0;
    function hold() {
      if (!box || !fixed) return;
      const width = parseFloat(getComputedStyle(box).getPropertyValue("--roadmap-day")) || day;
      box.scrollLeft = fixed.day * width - fixed.at;
      if (Math.abs(width - day) > 0.001) frame = requestAnimationFrame(hold);
      else setIsZooming(false);
    }
    // The first frame still has the old width.
    if (isZooming) frame = requestAnimationFrame(hold);
    else hold();
    return () => cancelAnimationFrame(frame);
  }, [day, isZooming]);

  // A plan before the first one moves the start of the chart. What people look at stays where it is.
  const oldOrigin = useRef(origin);
  useLayoutEffect(() => {
    if (scroller.current && oldOrigin.current !== origin) scroller.current.scrollLeft += (oldOrigin.current - origin) * day;
    oldOrigin.current = origin;
  }, [origin, day]);

  useImperativeHandle(actions, () => ({
    zoom: (next) => zoomTo(next, ((scroller.current?.clientWidth ?? 0) - names()) / 2, true),
    goTo: (to) => {
      const box = scroller.current;
      const isStill = matchMedia("(prefers-reduced-motion: reduce)").matches;
      box?.scrollTo({ left: (to - origin) * day - (box.clientWidth - names()) / 3, behavior: isStill ? "instant" : "smooth" });
    },
    show: (id) => barOf(id)?.scrollIntoView({ inline: "nearest", block: "nearest" }),
    focus: focusBar,
  }));

  useEffect(() => {
    // Pinching on a touch pad, or the wheel with Ctrl, zooms at the pointer.
    function onWheel(event: WheelEvent) {
      if (!event.ctrlKey || !scroller.current) return;
      event.preventDefault();
      const at = event.clientX - scroller.current.getBoundingClientRect().left - names();
      zoomTo(Math.min(Math.max(day * Math.exp(-event.deltaY * 0.01), leastDay), mostDay), Math.max(at, 0), false);
    }
    const box = scroller.current;
    box?.addEventListener("wheel", onWheel, { passive: false });
    return () => box?.removeEventListener("wheel", onWheel);
  });

  // Which bars are out of view, and on which side. Their rows show an arrow there.
  const [away, setAway] = useState<Record<string, "left" | "right" | undefined>>({});
  // A month that is cut at the edge says nothing, so it hides until all of it fits.
  const monthNames = major.map(({ day: at, label }) => `${at} ${label}`).join();
  useEffect(() => {
    const box = scroller.current;
    if (!box) return;
    const observer = new IntersectionObserver((entries) => entries.forEach(({ target, intersectionRatio }) => target.toggleAttribute("data-cut", intersectionRatio < 0.98)), {
      root: box,
      rootMargin: `0px 0px 0px ${-names()}px`,
      threshold: [0, 0.98, 1],
    });
    for (const month of box.querySelectorAll("[data-month]")) observer.observe(month);
    return () => observer.disconnect();
  }, [monthNames]);

  const rowIds = visible.map(({ id }) => id).join(" ");
  useEffect(() => {
    const box = scroller.current;
    if (!box) return;
    const observer = new IntersectionObserver(
      (entries) =>
        setAway((now) => {
          const next = { ...now };
          for (const { target, isIntersecting, boundingClientRect, rootBounds } of entries) next[(target as HTMLElement).dataset.bar!] = isIntersecting || !rootBounds ? undefined : boundingClientRect.left > rootBounds.left ? "right" : "left";
          return next;
        }),
      // Only the sides count, so rows further down know it too.
      { root: box, rootMargin: `10000px 0px 10000px ${-names()}px` },
    );
    for (const bar of box.querySelectorAll("[data-bar]")) observer.observe(bar);
    return () => observer.disconnect();
  }, [rowIds]);

  // A bar that is moved with the keys stays in view.
  const keyDay = draft?.by === "keys" ? draft.span.from + draft.span.to : undefined;
  useLayoutEffect(() => {
    if (keyDay !== undefined) document.activeElement?.closest("[data-bar]")?.scrollIntoView({ inline: "nearest", block: "nearest" });
  }, [keyDay]);

  function onBarKey(event: KeyboardEvent, id: string) {
    if (onKeyDown(event, id)) return;
    const at = visible.findIndex((plan) => plan.id === id);
    const next = { ArrowUp: visible[at - 1], ArrowDown: visible[at + 1], Home: visible[0], End: visible.at(-1) }[event.key];
    if (!["ArrowUp", "ArrowDown", "Home", "End"].includes(event.key)) return;
    event.preventDefault();
    if (next) focusBar(next.id);
  }

  return (
    <div
      ref={scroller}
      data-zooming={isZooming || undefined}
      data-gliding={(!isZooming && draft?.by !== "pointer") || undefined}
      className={cn("relative overflow-auto overscroll-contain select-none [--names:9.5rem] @3xl:[--names:15rem]", className)}
      style={{ "--roadmap-day": `${day}px` } as React.CSSProperties}
    >
      <style href="presets-roadmap" precedence="default">
        {css}
      </style>
      <div className="relative" style={{ width: `calc(var(--names) + var(--roadmap-day) * ${total})` }}>
        <div className="sticky top-0 z-20 flex h-12 border-b bg-background">
          <div ref={corner} className="sticky left-0 z-10 w-(--names) shrink-0 border-r bg-background" />
          <div aria-hidden="true" className="relative flex-1 overflow-clip text-xs">
            {major.map(({ day: at, label, length }) => (
              <span key={at} className="absolute top-1.5 font-medium" style={{ left: `calc(var(--roadmap-day) * ${at - origin})`, width: `calc(var(--roadmap-day) * ${length})` }}>
                <span data-month="" className="sticky left-(--names) inline-block px-2 whitespace-nowrap data-cut:invisible">{label}</span>
              </span>
            ))}
            {minor.map(({ day: at, label }) => (
              <span key={at} className="absolute bottom-1.5 left-0 px-2 whitespace-nowrap text-muted-foreground tabular-nums" style={{ translate: `calc(var(--roadmap-day) * ${at - origin})` }}>
                {label}
              </span>
            ))}
            <span className="absolute bottom-1 left-0" style={{ translate: `calc(var(--roadmap-day) * ${now - origin + 0.5})` }}>
              <span className="block -translate-x-1/2 rounded-sm bg-primary px-1.5 py-0.5 font-medium whitespace-nowrap text-primary-foreground">{writeDay(now)}</span>
            </span>
          </div>
        </div>

        <div className="relative" style={{ minHeight: height }}>
          <div aria-hidden="true" className="pointer-events-none absolute inset-y-0 right-0 left-(--names)">
            {minor.map(({ day: at }) => (
              <span key={at} className="absolute inset-y-0 left-0 w-px bg-border/50" style={{ translate: `calc(var(--roadmap-day) * ${at - origin})` }} />
            ))}
            {major.map(({ day: at }) => (
              <span key={at} className="absolute inset-y-0 left-0 w-px bg-border" style={{ translate: `calc(var(--roadmap-day) * ${at - origin})` }} />
            ))}
            <span className="absolute inset-y-0 left-0 z-1 w-px bg-foreground/70" style={{ translate: `calc(var(--roadmap-day) * ${now - origin + 0.5})` }} />
            <Links {...{ plans, shown, tops, origin, day, clashes, lit, height }} isHidden={isZooming} isGliding={draft?.by !== "pointer"} />
          </div>

          {sections.map(({ group, isFolded, rows }) => (
            <section key={group} aria-label={group}>
              <div className="relative flex" style={{ height: headHeight }}>
                <h2 className="sticky left-0 z-10 w-(--names) shrink-0 border-r bg-background">
                  <button
                    type="button"
                    aria-expanded={!isFolded}
                    onClick={() => onFold(group)}
                    className="flex size-full cursor-pointer items-center gap-1.5 px-3 text-left text-sm font-semibold outline-ring focus-visible:outline-2 focus-visible:-outline-offset-2 sm:px-4"
                  >
                    <svg viewBox="0 0 24 24" className={cn("-ml-1 size-4 shrink-0 text-muted-foreground transition-transform duration-200 motion-reduce:transition-none", isFolded && "-rotate-90")} fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="m7 10 5 5 5-5" />
                    </svg>
                    <span aria-hidden="true" className={cn("mr-1 size-2.5 shrink-0 rounded-full", groupLooks[group]?.done)} />
                    <span className="truncate">{group}</span>
                    <span className="font-normal text-muted-foreground tabular-nums">{rows.length}</span>
                  </button>
                </h2>
                <GroupLine group={group} rows={rows} shown={shown} origin={origin} />
              </div>
              {!isFolded && (
                <ul>
                  {rows.map((plan) => (
                    <li key={plan.id} data-bar-row={plan.id} className={cn("group/row relative flex", selected === plan.id && "bg-accent/60")} style={{ height: rowHeight }}>
                      <div className="sticky left-0 z-10 w-(--names) shrink-0 border-r bg-background">
                        {/* A bar can be far away. This brings it into view. */}
                        <button
                          type="button"
                          tabIndex={-1}
                          onClick={() => focusBar(plan.id)}
                          className={cn("flex size-full cursor-pointer items-center gap-2 pr-3 pl-4 text-left text-sm outline-ring transition-colors group-hover/row:bg-accent focus-visible:outline-2 focus-visible:-outline-offset-2 sm:pl-8", selected === plan.id && "bg-accent")}
                        >
                          <span title={plan.name} className={cn("min-w-0 flex-1 truncate", plan.done === 100 && "text-muted-foreground")}>
                            {plan.name}
                          </span>
                          {isLate(plan, now) && <span className="hidden shrink-0 text-xs font-medium text-destructive @3xl:inline">Late</span>}
                          {unsaved.includes(plan.id) ? (
                            <span className="shrink-0 text-xs font-medium text-destructive">Not saved</span>
                          ) : (
                            <Avatar name={plan.lead} size="sm" title={plan.lead} className="hidden size-6 @3xl:inline-grid" />
                          )}
                        </button>
                      </div>
                      <div className="relative flex-1">
                        <RoadmapBar
                          plan={plan}
                          span={shown.get(plan.id) ?? spans.get(plan.id)!}
                          origin={origin}
                          isHeld={draft?.id === plan.id && draft.grip !== "link"}
                          target={draft?.id === plan.id ? draft.span : undefined}
                          isPushed={draft !== undefined && draft.id !== plan.id && shown.get(plan.id)?.from !== spans.get(plan.id)?.from}
                          isTarget={draft?.link?.to === plan.id}
                          isSelected={selected === plan.id}
                          isTabStop={plan.id === stop}
                          waitsFor={writeList(plan.after.flatMap((id) => plans.find((one) => one.id === id)?.name ?? []))}
                          onOpen={() => !isAfterDrag() && onOpen(plan.id)}
                          onFocus={() => setTabStop(plan.id)}
                          onBlur={onBlur}
                          onHover={(isOver) => setHovered(isOver ? plan.id : undefined)}
                          onKeyDown={(event) => onBarKey(event, plan.id)}
                          onPointerDown={(event, grip) => onPointerDown(event, plan.id, grip)}
                        />
                        {away[plan.id] && (
                          <span className={cn("pointer-events-none absolute inset-0 z-2 flex items-center", away[plan.id] === "right" && "justify-end")}>
                            <button
                              type="button"
                              tabIndex={-1}
                              aria-label={`Go to the bar of ${plan.name}`}
                              onClick={() => focusBar(plan.id)}
                              className="pointer-events-auto sticky right-2 left-[calc(var(--names)+0.5rem)] grid size-7 cursor-pointer place-items-center rounded-full border bg-card text-muted-foreground shadow-xs outline-ring transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-2"
                            >
                              <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                <path d={away[plan.id] === "right" ? "M5 12h14M13 6l6 6-6 6" : "M19 12H5M11 6l-6 6 6 6"} />
                              </svg>
                            </button>
                          </span>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </section>
          ))}
        </div>
      </div>
    </div>
  );
}

/** From the first day of a group to its last one. */
function GroupLine({ group, rows, shown, origin }: { group: string; rows: Plan[]; shown: Spans; origin: number }) {
  const all = rows.flatMap(({ id }) => shown.get(id) ?? []);
  const from = Math.min(...all.map((span) => span.from));
  const to = Math.max(...all.map((span) => span.to));
  return (
    <div aria-hidden="true" className="relative flex-1">
      <span
        className={cn(
          "absolute top-1/2 left-0 h-1.5 -translate-y-1/2 rounded-full opacity-50 in-data-gliding:transition-[translate,width] in-data-gliding:duration-300 in-data-gliding:ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none",
          groupLooks[group]?.done,
        )}
        style={{ translate: `calc(var(--roadmap-day) * ${from - origin}) -50%`, width: `calc(var(--roadmap-day) * ${to - from})` }}
      />
    </div>
  );
}

interface LinksProps {
  plans: Plan[];
  shown: Spans;
  tops: Map<string, number>;
  origin: number;
  day: number;
  clashes: { from: string; to: string }[];
  lit?: string;
  height: number;
  isHidden: boolean;
  isGliding: boolean;
}

/** The lines between plans that wait for each other. The ones of the bar people point at are stronger, and only they go to another group. */
function Links({ plans, shown, tops, origin, day, clashes, lit, height, isHidden, isGliding }: LinksProps) {
  const groupOf = new Map(plans.map(({ id, group }) => [id, group]));
  const lines = plans.flatMap((plan) =>
    plan.after.flatMap((id) => {
      const [a, b] = [shown.get(id), shown.get(plan.id)];
      const [y1, y2] = [tops.get(id), tops.get(plan.id)];
      // A line to a folded group has nowhere to go.
      if (!a || !b || y1 === undefined || y2 === undefined) return [];
      const isClash = clashes.some((clash) => clash.from === id && clash.to === plan.id);
      const isLit = lit === id || lit === plan.id;
      // A long line through other groups would look like a line of the days, so it waits until people point at one of its plans.
      if (!isLit && !isClash && groupOf.get(id) !== plan.group) return [];
      const d = linkPath((a.to - origin) * day, y1 + rowHeight / 2, (b.from - origin) * day, y2 + rowHeight / 2, (b.to - b.from) * day);
      return { key: `${id} ${plan.id}`, d, isClash, isLit };
    }),
  );
  return (
    <svg className={cn("absolute top-0 left-0 w-full overflow-visible transition-opacity duration-150 motion-reduce:transition-none", isHidden && "opacity-0 duration-0")} style={{ height }} fill="none" strokeLinejoin="round">
      {/* The strong ones come last, so they are on top. */}
      {lines
        .sort((a, b) => Number(a.isLit || a.isClash) - Number(b.isLit || b.isClash))
        .map(({ key, d, isClash, isLit }) => (
          <path
            key={key}
            d={d}
            // Browsers that can will let the line glide with the bars.
            style={{ d: `path("${d}")` } as React.CSSProperties}
            strokeWidth={isLit || isClash ? 1.5 : 1}
            strokeDasharray={isClash ? "4 3" : undefined}
            className={cn(
              isGliding && "transition-[d,stroke] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none",
              isClash ? "stroke-destructive" : isLit ? "stroke-foreground" : "stroke-muted-foreground/60",
            )}
          />
        ))}
    </svg>
  );
}
