"use client";

import { type ComponentProps, type CSSProperties, type PointerEvent, type ReactNode, useState } from "react";
import { type AgentState, formatDuration, StateIcon, stateNames, useNow } from "@/components/presets/agent-state";
import { getTimeTicks, useTimeView } from "@/components/presets/agent-timeline-view";
import { Button } from "@/components/presets/button";
import { cn } from "@/lib/utils";

export interface TimelineSpan {
  /** Working, waiting for something, asking a person, or a try that did not work. */
  state: "running" | "waiting" | "asking" | "failed";
  /** What it did in this time, such as "Reading 14 files". */
  label?: string;
  /** In milliseconds, as Date.now() gives it. Without an end it is still going on. */
  startedAt: number;
  endedAt?: number;
}

export interface TimelineAgent {
  id: string;
  name: string;
  /** The id of the agent that started this one. */
  startedBy?: string;
  /** Oldest first. */
  spans: TimelineSpan[];
  /** How it ended. By default it is done when its last span has an end, and failed when that one failed. */
  state?: AgentState;
}

export interface AgentTimelineProps extends Omit<ComponentProps<"section">, "title" | "children"> {
  agents: TimelineAgent[];
  title?: string;
  /** The time now, when you replay an old run or use the clock of your server. */
  now?: number;
  /** Shows a button next to every agent that failed. */
  onRunAgain?: (id: string) => void;
  locale?: string;
}

interface Row extends TimelineAgent {
  depth: number;
  /** The row of the agent that started it. */
  parent?: number;
  state: AgentState;
}

/** Every agent comes right after the one that started it, first started first. */
function toRows(agents: TimelineAgent[]) {
  const ids = new Set(agents.map(({ id }) => id));
  const start = ({ spans }: TimelineAgent) => spans[0]?.startedAt ?? Infinity;
  const rows: Row[] = [];
  const seen = new Set<string>();
  function add(agent: TimelineAgent, depth: number, parent?: number) {
    if (seen.has(agent.id)) return;
    seen.add(agent.id);
    const last = agent.spans[agent.spans.length - 1];
    const state = agent.state ?? (!last ? "waiting" : last.endedAt === undefined || last.state === "failed" ? last.state : "done");
    const index = rows.push({ ...agent, depth, parent, state }) - 1;
    for (const child of agents.filter(({ startedBy }) => startedBy === agent.id).sort((a, b) => start(a) - start(b))) add(child, depth + 1, index);
  }
  for (const agent of agents) if (!agent.startedBy || !ids.has(agent.startedBy)) add(agent, 0);
  // Two agents that started each other would be lost otherwise.
  for (const agent of agents) add(agent, 0);
  return rows;
}

// The view is two numbers on the box around everything. All places are worked out from them in CSS, so one
// transition moves and zooms all of it. A bar is as wide as the track and cut to its time.
const css = `
@property --timeline-from { syntax: "<number>"; inherits: true; initial-value: 0; }
@property --timeline-span { syntax: "<number>"; inherits: true; initial-value: 1; }
[data-slot="agent-timeline"] [style*="--time"] { --at: calc((var(--time) - var(--timeline-from)) / var(--timeline-span) * 100cqw) }
[data-slot="agent-timeline"] [style*="--start"] {
  --cut: inset(0 calc(100% - max(var(--end) - var(--timeline-from), var(--start) - var(--timeline-from)) / var(--timeline-span) * 100%) 0 calc((var(--start) - var(--timeline-from)) / var(--timeline-span) * 100%) round 5px);
}
@media (prefers-reduced-motion: reduce) { [data-slot="agent-timeline"] [style*="--timeline-from"] { transition: none !important } }
`;
const at = (time: number) => ({ "--time": time }) as CSSProperties;

const spanNames = { running: "Working", waiting: "Waiting", asking: "Waiting for you", failed: "Failed" };

export function AgentTimeline({ agents, title = "Agents", now: givenNow, onRunAgain, locale, className, ...props }: AgentTimelineProps) {
  const rows = toRows(agents);
  const spans = agents.flatMap((agent) => agent.spans);
  const isLive = spans.some(({ endedAt }) => endedAt === undefined);
  const clock = useNow(isLive && givenNow === undefined);
  const known = Math.max(...spans.map(({ startedAt, endedAt }) => endedAt ?? startedAt));
  const now = Math.max(givenNow ?? clock ?? known, known);
  const zero = Math.min(...spans.map(({ startedAt }) => startedAt));
  const end = spans.length ? Math.max(now - zero, 1000) : 1000;

  const { track, view, motion, isWhole, show, zoom, handlers } = useTimeView({ from: 0, to: end });
  const [point, setPoint] = useState<{ time: number; row: number }>();
  const span = view.to - view.from;
  const toPlace = (time: number) => (time - view.from) / span;
  const ticks = getTimeTicks(view);
  // While agents work, the scale moves on with the clock without a stop.
  const moves = motion === "glide" ? "300ms cubic-bezier(0.16,1,0.3,1)" : motion === "live" && isWhole && isLive ? "1000ms linear" : "0s";
  const kinds = (["running", "waiting", "asking", "failed"] as const).filter((kind) => spans.some(({ state }) => state === kind));

  function onPoint(event: PointerEvent<HTMLElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    const row = Math.floor(((event.clientY - box.top) / box.height) * rows.length);
    setPoint({ time: view.from + ((event.clientX - box.left) / box.width) * span, row: Math.min(Math.max(row, 0), rows.length - 1) });
  }
  const pointed = point && rows[point.row]?.spans.findLast((item) => item.startedAt - zero <= point.time && (item.endedAt ?? now) - zero >= point.time);

  return (
    <section
      data-slot="agent-timeline"
      aria-label={title}
      className={cn("@container/timeline w-full overflow-clip rounded-xl border border-transparent bg-card shadow-(--shadow-box) text-sm text-card-foreground", className)}
      {...props}
    >
      <style href="agent-timeline" precedence="default">
        {css}
      </style>
      <header className="flex min-h-12 items-center gap-4 border-b pr-2 pl-4 @max-lg/timeline:flex-wrap @max-lg/timeline:gap-y-0">
        <p className="min-w-0 truncate font-semibold @max-lg/timeline:flex-1 @max-lg/timeline:leading-12">{title}</p>
        <ul aria-hidden="true" className="flex flex-wrap gap-x-4 gap-y-1 text-xs whitespace-nowrap text-muted-foreground @max-lg/timeline:order-last @max-lg/timeline:w-full @max-lg/timeline:pb-3">
          {kinds.map((kind) => (
            <li key={kind} className="flex items-center gap-2">
              <Bar state={kind} className="w-5" />
              {spanNames[kind]}
            </li>
          ))}
        </ul>
        <div className={cn("ml-auto flex shrink-0 items-center", rows.length === 0 && "hidden")}>
          <ZoomButton name="Zoom out" disabled={isWhole} onClick={() => zoom(1 / 1.6)}>
            <path d="M5 12h14" />
          </ZoomButton>
          <ZoomButton name="Zoom in" onClick={() => zoom(1.6)}>
            <path d="M5 12h14M12 5v14" />
          </ZoomButton>
          <ZoomButton name="Show everything" disabled={isWhole} onClick={() => show({ from: 0, to: end }, "glide")}>
            <path d="M4 5v14M20 5v14M8 12h8M10.5 9.5 8 12l2.5 2.5M13.5 9.5 16 12l-2.5 2.5" />
          </ZoomButton>
        </div>
      </header>

      {rows.length === 0 ? (
        <p className="px-3.5 py-5 text-center text-muted-foreground">No agents yet</p>
      ) : (
        <div className="relative grid grid-cols-1 @lg/timeline:grid-cols-[clamp(9rem,37%,17rem)_minmax(0,1fr)]" style={{ "--rows": rows.length, "--timeline-from": view.from, "--timeline-span": span, transition: `--timeline-from ${moves}, --timeline-span ${moves}` } as CSSProperties}>
          {/* Narrow places put the names above the bars. Pointing goes through them, except on the names. */}
          <ul className="z-1 h-[calc(var(--rows)*3rem)] @max-lg/timeline:pointer-events-none @max-lg/timeline:col-start-1 @max-lg/timeline:row-start-1 @lg/timeline:border-r">
            {rows.map((row, index) => {
              const last = row.spans[row.spans.length - 1];
              const [from, to] = [(row.spans[0]?.startedAt ?? zero) - zero, (last?.endedAt ?? now) - zero];
              return (
                <li key={row.id} className="flex h-12 items-center pr-2 @max-lg/timeline:items-start @max-lg/timeline:pt-1.5" style={{ paddingInlineStart: `${row.depth * 0.875}rem` }}>
                  <button
                    type="button"
                    disabled={row.spans.length === 0}
                    title="Zoom to its time"
                    onClick={() => show({ from: from - (to - from) * 0.05, to: to + (to - from) * 0.05 }, "glide")}
                    onPointerEnter={() => setPoint({ time: -1, row: index })}
                    onPointerLeave={() => setPoint(undefined)}
                    className="pointer-events-auto mx-1.5 flex min-h-6 min-w-0 cursor-pointer items-center gap-2 rounded-(--radius-button) px-2 text-left outline-ring focus-visible:outline-2 disabled:cursor-default @lg/timeline:min-h-10 @lg/timeline:flex-1"
                  >
                    <StateIcon state={row.state} />
                    <span className="sr-only">{stateNames[row.state]}: </span>
                    <span className="flex min-w-0 gap-x-2 @lg/timeline:flex-col">
                      <span className="truncate @max-lg/timeline:shrink-0">{row.name}</span>
                      {last?.label && <span className={cn("truncate text-xs/5 @lg/timeline:text-xs/4", row.state === "failed" ? "text-red-ink" : "text-muted-foreground")}>{last.label}</span>}
                    </span>
                  </button>
                  {onRunAgain && row.state === "failed" && (
                    <Button
                      size="sm"
                      variant="outline"
                      className="pointer-events-auto h-7 shrink-0 @max-lg/timeline:ml-auto @max-lg/timeline:h-6"
                      onClick={(event) => {
                        // The button goes away, so the focus moves to the name of the agent.
                        event.currentTarget.parentElement?.querySelector("button")?.focus();
                        onRunAgain(row.id);
                      }}
                    >
                      Try again<span className="sr-only">: {row.name}</span>
                    </Button>
                  )}
                </li>
              );
            })}
          </ul>

          <div className="min-w-0 px-3.5 @max-lg/timeline:col-start-1 @max-lg/timeline:row-start-1">
            <div
              ref={track}
              role="group"
              tabIndex={0}
              aria-label="Time. Plus and minus zoom, the arrow keys move, zero shows everything."
              {...handlers}
              onPointerMove={(event) => {
                handlers.onPointerMove(event);
                onPoint(event);
              }}
              onPointerLeave={() => setPoint(undefined)}
              className={cn(
                "@container relative h-[calc(var(--rows)*3rem)] touch-pan-y overflow-hidden select-none -outline-offset-2 outline-ring focus-visible:outline-2",
                !isWhole && "cursor-grab active:cursor-grabbing",
              )}
            >
              {point && <div aria-hidden="true" className="absolute inset-x-0 h-12 bg-foreground/4" style={{ top: `${point.row * 3}rem` }} />}
              {ticks.map((tick) => (
                <span key={tick} aria-hidden="true" style={at(tick)} className="absolute inset-y-0 left-0 w-px translate-x-(--at) bg-border opacity-60 transition-opacity duration-300 starting:opacity-0" />
              ))}
              {/* Who started whom. All of these lines come first, so they pass behind the bars of the agents between. */}
              {rows.map(
                ({ id, parent, spans: list }, index) =>
                  parent !== undefined &&
                  list.length > 0 && (
                    <span
                      key={id}
                      aria-hidden="true"
                      style={{ ...at(list[0].startedAt - zero), top: `${parent * 3 + 1.5}rem`, height: `${(index - parent) * 3}rem` }}
                      className="pointer-events-none absolute left-0 w-px translate-x-(--at) bg-input @max-lg/timeline:hidden"
                    />
                  ),
              )}
              {rows.map(({ id, state, spans: list }, index) => (
                <div key={id} aria-hidden="true" className="pointer-events-none absolute inset-x-0 h-12" style={{ top: `${index * 3}rem` }}>
                  {list.map((item) => (
                    <Bar
                      key={item.startedAt}
                      state={item.state}
                      style={{ "--start": item.startedAt - zero, "--end": (item.endedAt ?? now) - zero } as CSSProperties}
                      className={cn("absolute inset-x-0 top-1/2 -translate-y-1/2 [clip-path:var(--cut)] @max-lg/timeline:top-3/4", pointed && item !== pointed && "opacity-35")}
                    />
                  ))}
                  {state === "failed" && list.length > 0 && list[list.length - 1].state !== "waiting" && (
                    <span style={at((list[list.length - 1].endedAt ?? now) - zero)} className="absolute top-1/2 left-0 -ml-4 translate-x-(--at) -translate-y-1/2 rounded-full bg-card p-px @max-lg/timeline:top-3/4">
                      <StateIcon state="failed" />
                    </span>
                  )}
                </div>
              ))}
              {point && point.time >= 0 && (
                <span aria-hidden="true" className="pointer-events-none absolute inset-y-0 w-px bg-foreground/40" style={{ left: `${toPlace(point.time) * 100}%` }} />
              )}
              {point && pointed && (
                <div
                  aria-hidden="true"
                  className={cn(
                    "pointer-events-none absolute z-10 max-w-56 rounded-lg border border-transparent bg-popover shadow-(--shadow-popup) px-3 py-2.5 text-xs text-popover-foreground",
                    toPlace(point.time) > 0.5 ? "-translate-x-[calc(100%+0.75rem)]" : "translate-x-3",
                    point.row > 0 && point.row >= rows.length - 2 ? "bottom-1" : "",
                  )}
                  style={{ left: `${toPlace(point.time) * 100}%`, top: point.row > 0 && point.row >= rows.length - 2 ? undefined : `${point.row * 3 + 0.25}rem` }}
                >
                  <p className="font-medium">{pointed.label ?? spanNames[pointed.state]}</p>
                  <p className="mt-0.5 text-muted-foreground tabular-nums">
                    {pointed.label && `${spanNames[pointed.state]}, `}
                    {formatDuration((pointed.endedAt ?? now) - pointed.startedAt, locale)}
                  </p>
                </div>
              )}
            </div>
          </div>

          <div aria-hidden="true" className="border-t px-3.5 text-xs text-muted-foreground tabular-nums @lg/timeline:col-start-2">
            <div className="@container relative h-7">
              {ticks.map((tick) => (
                <span
                  key={tick}
                  style={at(tick)}
                  // In the middle under its line, but never over the edge.
                  className="absolute top-1.5 left-0 translate-x-[clamp(-0.5rem,var(--at)-50%,100cqw-100%)] whitespace-nowrap transition-opacity duration-300 starting:opacity-0"
                >
                  {tick === 0 ? "0" : formatDuration(tick, locale)}
                </span>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* The same facts for screen readers. */}
      <ul className="sr-only">
        {rows.map(({ id, name, parent, spans: list, state }) => (
          <li key={id}>
            {name}: {stateNames[state]}
            {parent !== undefined && `, started by ${rows[parent].name}`}
            {list.map((item) => (
              <span key={item.startedAt}>
                . {spanNames[item.state]}
                {item.label && `: ${item.label}`}, from {formatDuration(item.startedAt - zero, locale)}
                {item.endedAt === undefined ? " until now" : ` to ${formatDuration(item.endedAt - zero, locale)}`}
              </span>
            ))}
          </li>
        ))}
      </ul>
    </section>
  );
}

const fills = {
  running: "h-2.5 rounded-full bg-primary",
  waiting: "h-0.5 bg-[repeating-linear-gradient(90deg,var(--muted-foreground)_0_2px,transparent_2px_5px)]",
  asking: "h-2.5 rounded-full bg-[repeating-linear-gradient(90deg,var(--warning)_0_5px,transparent_5px_7px)]",
  failed: "h-2.5 rounded-full bg-destructive",
};

/** Working is a full bar, waiting a thin line of dots, waiting for a person a bar of dashes, and a try that failed is red. */
function Bar({ state, className, ...props }: { state: TimelineSpan["state"] } & ComponentProps<"span">) {
  return <span aria-hidden="true" className={cn("transition-opacity duration-150", fills[state], className)} {...props} />;
}

function ZoomButton({ name, disabled, onClick, children }: { name: string; disabled?: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-label={name}
      title={name}
      // It stays focusable, so the focus is not lost when the last step out disables it.
      aria-disabled={disabled || undefined}
      onClick={() => !disabled && onClick()}
      className="grid size-7 cursor-pointer place-items-center rounded-(--radius-button) text-muted-foreground outline-ring transition-colors hover:not-aria-disabled:bg-accent hover:not-aria-disabled:text-foreground focus-visible:outline-2 aria-disabled:cursor-default aria-disabled:opacity-40"
    >
      <svg className="size-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        {children}
      </svg>
    </button>
  );
}
