"use client";

import { type CSSProperties, type KeyboardEvent, type ReactNode, useMemo, useRef, useState } from "react";
import { Button } from "@/components/presets/button";
import { Card } from "@/components/presets/card";
import { CopyButton } from "@/components/presets/copy-button";
import { EmptyState } from "@/components/presets/empty-state";
import { Skeleton } from "@/components/presets/skeleton";
import { buildTrace, findBroken, findSlowest, flatten, getTicks, type TraceRow, type TraceSpan, writeTime } from "@/components/presets/trace-viewer-tree";
import { cn } from "@/lib/utils";

export type { TraceSpan } from "@/components/presets/trace-viewer-tree";

export interface TraceViewerProps {
  /** What was asked for, such as "POST /answer". */
  name: string;
  /** Every step of the request, in any order. Leave it out while you load. */
  spans?: TraceSpan[];
  /** One more fact under the name, such as when it was. */
  note?: ReactNode;
  /** The id of the step people see first. By default the one that broke, or else the slowest. */
  defaultSelected?: string;
  locale?: string;
  className?: string;
}

/** Each service keeps its color in the whole block. */
const colors = ["bg-chart-1", "bg-chart-2", "bg-chart-3", "bg-chart-6", "bg-chart-5", "bg-chart-4"];

/** One request through all its steps, on one line of time. It opens at the step that broke or took the longest. */
export function TraceViewer({ spans, ...props }: TraceViewerProps) {
  if (!spans) return <Loading name={props.name} className={props.className} />;
  return <Trace spans={spans} {...props} />;
}

function Trace({ name, spans, note, defaultSelected, locale = "en-US", className }: TraceViewerProps & { spans: TraceSpan[] }) {
  const { rows, total } = useMemo(() => buildTrace(spans), [spans]);
  const broken = findBroken(rows);
  const slowest = findSlowest(rows);
  const [chosen, setChosen] = useState(defaultSelected);
  const [closed, setClosed] = useState<string[]>([]);
  /** The step whose time fills the whole width. */
  const [near, setNear] = useState<string>();
  const tree = useRef<HTMLDivElement>(null);

  const all = flatten(rows);
  const shown = flatten(rows, ({ span }) => !closed.includes(span.id));
  const current = shown.find(({ span }) => span.id === chosen) ?? shown.find((row) => row === (broken ?? slowest)) ?? shown[0];
  const zoom = all.find(({ span }) => span.id === near);
  const [from, to] = zoom && zoom.end > zoom.span.start ? [zoom.span.start, zoom.end] : [0, total || 1];

  // The service that worked the longest comes first.
  const services = [...all.reduce((sums, { span, own }) => sums.set(span.service, (sums.get(span.service) ?? 0) + own), new Map<string, number>())].sort((a, b) => b[1] - a[1]);
  const colorOf = (service: string) => colors[services.findIndex(([one]) => one === service) % colors.length];
  const time = (value: number) => writeTime(value, locale);

  function go(row: TraceRow) {
    // Steps around it open, so it can be seen.
    const parents: string[] = [];
    for (let parent = row.span.parent; parent && !parents.includes(parent); parent = all.find(({ span }) => span.id === parent)?.span.parent) parents.push(parent);
    setClosed((now) => now.filter((id) => !parents.includes(id)));
    setChosen(row.span.id);
    requestAnimationFrame(() => find(row.span.id)?.scrollIntoView({ block: "nearest" }));
  }
  const find = (id: string) => tree.current?.querySelector<HTMLElement>(`[data-span="${CSS.escape(id)}"]`);
  const fold = (id: string, close: boolean) => setClosed((now) => (close ? [...now, id] : now.filter((one) => one !== id)));

  function press(event: KeyboardEvent, row: TraceRow) {
    const { id, parent } = row.span;
    const at = shown.indexOf(row);
    const isOpen = !closed.includes(id);
    const isParent = row.children.length > 0;
    const next = {
      ArrowDown: shown[at + 1],
      ArrowUp: shown[at - 1],
      Home: shown[0],
      End: shown.at(-1),
      ArrowRight: isParent && isOpen ? row.children[0] : undefined,
      ArrowLeft: isParent && isOpen ? undefined : shown.find(({ span }) => span.id === parent),
    }[event.key];
    if (event.metaKey || event.ctrlKey || event.altKey) return;
    if (event.key === "ArrowRight" && isParent && !isOpen) fold(id, false);
    else if (event.key === "ArrowLeft" && isParent && isOpen) fold(id, true);
    else if ((event.key === "Enter" || event.key === " ") && isParent) fold(id, isOpen);
    else if (next) {
      setChosen(next.span.id);
      find(next.span.id)?.focus();
    } else if (!event.key.startsWith("Arrow")) return;
    event.preventDefault();
  }

  if (!current) {
    return (
      <Card className={cn("w-full max-w-5xl gap-0 p-0", className)}>
        <EmptyState title="No steps in this request" description="Either nothing was recorded, or it is too old and was deleted." />
      </Card>
    );
  }

  const columns = "grid grid-cols-[minmax(0,1fr)_auto] gap-x-3 @3xl:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]";
  return (
    <Card data-slot="trace-viewer" className={cn("@container w-full max-w-5xl gap-0 overflow-clip p-0 text-sm", className)}>
      <header className="p-4 @2xl:p-5">
        <div className="flex flex-wrap items-baseline gap-x-3">
          <h2 className="text-lg leading-7 font-semibold wrap-anywhere">{name}</h2>
          <p className="text-muted-foreground tabular-nums">
            {time(total)}, {all.length} {all.length === 1 ? "step" : "steps"}
            {note && <>, {note}</>}
          </p>
        </div>
        {/* What people come for: what broke, and what was slow. */}
        <div className="mt-3 grid gap-2 @2xl:grid-cols-2">
          {broken && (
            <Finding title="This broke" look="bg-red-soft text-red-ink" row={broken} onGo={go}>
              {/* All of it is further down, at the step. */}
              {broken.span.error?.split("\n")[0]}
            </Finding>
          )}
          {slowest && slowest.own > 0 && (
            <Finding title="This took the longest" look="bg-yellow-soft text-yellow-ink" row={slowest} onGo={go}>
              {time(slowest.own)} of {time(total)}
            </Finding>
          )}
        </div>
      </header>

      <div className={cn(columns, "items-center border-t bg-muted px-4 py-2 text-xs text-muted-foreground @2xl:px-5")}>
        <p className="flex min-h-6 items-center gap-2">
          {zoom ? (
            <>
              <span className="truncate">Close up: {zoom.span.name}</span>
              <button type="button" onClick={() => setNear(undefined)} className="min-h-6 shrink-0 cursor-pointer rounded-(--radius-button) font-medium text-foreground underline underline-offset-4 outline-ring focus-visible:outline-2">
                Show all
              </button>
            </>
          ) : (
            "Step"
          )}
        </p>
        {/* On a phone the bars take the whole width, so the times get their own line above them. */}
        <div aria-hidden="true" className="relative me-14 h-5 leading-5 @max-3xl:col-span-2 @max-3xl:me-0 @max-3xl:mt-0.5">
          {getTicks(from, to).map((tick) => (
            <span key={tick} className="absolute whitespace-nowrap tabular-nums not-first:-translate-x-1/2" style={{ left: `${((tick - from) / (to - from)) * 100}%` }}>
              {tick === 0 ? 0 : time(tick)}
            </span>
          ))}
        </div>
      </div>

      <div ref={tree} role="tree" aria-label="Steps" className="max-h-112 overflow-y-auto border-t py-1.5 @max-3xl:max-h-152">
        {shown.map((row) => {
          const { span, level, end, working, children } = row;
          const isOpen = !closed.includes(span.id);
          const place = (value: number) => Math.min(Math.max(((value - from) / (to - from)) * 100, 0), 100);
          const [left, right] = [place(span.start), place(end)];
          const isOutside = end < from || span.start > to;
          const color = colorOf(span.service);
          const bar = span.error === undefined ? color : "bg-destructive";
          const siblings = all.find(({ children }) => children.includes(row))?.children ?? rows;
          const took = span.duration === undefined ? "no end" : time(span.duration);
          return (
            <div
              key={span.id}
              data-span={span.id}
              role="treeitem"
              aria-level={level}
              aria-posinset={siblings.indexOf(row) + 1}
              aria-setsize={siblings.length}
              aria-expanded={children.length > 0 ? isOpen : undefined}
              aria-selected={row === current}
              tabIndex={row === current ? 0 : -1}
              onClick={() => setChosen(span.id)}
              onKeyDown={(event) => press(event, row)}
              className={cn(columns, "cursor-pointer items-center px-4 py-1.5 -outline-offset-2 outline-ring hover:bg-accent focus-visible:outline-2 aria-selected:bg-chosen/60 @2xl:px-5 @3xl:py-0", isOutside && "opacity-50")}
            >
              <span className="flex min-w-0 items-center ps-[calc(var(--level)*0.75rem)] @3xl:h-9 @3xl:ps-[calc(var(--level)*1.125rem)]" style={{ "--level": Math.min(level - 1, 8) } as CSSProperties}>
                {children.length > 0 ? (
                  <span
                    aria-hidden="true"
                    onClick={(event) => {
                      event.stopPropagation();
                      setChosen(span.id);
                      fold(span.id, isOpen);
                    }}
                    className="-ms-1.5 grid size-6 shrink-0 place-items-center rounded-sm text-muted-foreground hover:text-foreground"
                  >
                    <svg viewBox="0 0 24 24" className={cn("size-3.5 transition-[rotate] duration-200 motion-reduce:transition-none rtl:-scale-x-100", isOpen && "rotate-90")} fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
                      <path d="m9 6 6 6-6 6" />
                    </svg>
                  </span>
                ) : (
                  <span className="w-4.5 shrink-0" />
                )}
                <span className={cn("size-2 shrink-0 rounded-full", color)} />
                <span className={cn("ms-2 truncate @max-3xl:text-pretty @max-3xl:whitespace-normal", span.error !== undefined && "font-medium text-destructive")}>
                  {span.name}
                  <span className="sr-only">
                    , {span.service}, {took}, starts at {time(span.start)}
                    {span.error !== undefined && ", failed"}
                  </span>
                </span>
                {span.error !== undefined && (
                  <svg viewBox="0 0 24 24" className="ms-1.5 size-4 shrink-0 text-destructive" aria-hidden="true">
                    <circle cx="12" cy="12" r="10" fill="currentColor" />
                    <path d="M12 7v6M12 16.5v.01" stroke="var(--card)" strokeWidth="2.5" strokeLinecap="round" />
                  </svg>
                )}
              </span>
              <span aria-hidden="true" className="text-xs text-muted-foreground tabular-nums @3xl:hidden">{took}</span>
              <span aria-hidden="true" className="relative me-14 h-3 @max-3xl:col-span-2 @max-3xl:me-0 @max-3xl:mt-1 @max-3xl:h-1.5 @max-3xl:rounded-[3px] @max-3xl:bg-foreground/8">
                {!isOutside && (
                  <>
                    {/* Pale while it waits for the steps inside it, and full where it works itself. */}
                    <span className={cn("absolute inset-y-0 overflow-hidden rounded-[3px] transition-[left,right] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none", span.duration === undefined && "mask-r-from-60%")} style={{ left: `min(${left}%, 100% - 3px)`, right: `min(${100 - right}%, 100% - ${left}% - 3px)` }}>
                      <span className={cn("absolute inset-0 opacity-30", bar)} />
                      {working.map(([a, b]) => (
                        <span key={a} className={cn("absolute inset-y-0", bar)} style={{ left: `${((place(a) - left) / (right - left || 1)) * 100}%`, right: `${((right - place(b)) / (right - left || 1)) * 100}%` }} />
                      ))}
                    </span>
                    <span className="absolute -top-0.5 ms-2 text-xs leading-4 whitespace-nowrap text-muted-foreground tabular-nums @max-3xl:hidden" style={{ left: `${right}%` }}>
                      {took}
                    </span>
                  </>
                )}
              </span>
            </div>
          );
        })}
      </div>

      <ul aria-label="Time each service worked" className="flex flex-wrap gap-x-5 gap-y-1.5 border-t px-4 py-3 text-xs text-muted-foreground tabular-nums @2xl:px-5">
        {services.map(([service, own]) => (
          <li key={service} className="flex min-w-0 items-center gap-1.5">
            <span aria-hidden="true" className={cn("size-2 shrink-0 rounded-full", colorOf(service))} />
            <span className="truncate">{service}</span>
            <span className="font-medium text-foreground">{time(own)}</span>
          </li>
        ))}
      </ul>

      <div className="border-t bg-muted p-4 @2xl:p-5">
        <div className="flex flex-wrap items-start justify-between gap-x-4 gap-y-3">
          <div className="min-w-0">
            <h3 className="text-base font-semibold wrap-anywhere">{current.span.name}</h3>
            <p className="text-pretty text-muted-foreground tabular-nums">
              {current.span.service}. Starts at {time(current.span.start)}{" "}
              {current.span.duration === undefined ? "and never ended." : <>and takes {time(current.span.duration)}{current.children.length > 0 && `, ${time(current.own)} of it by itself`}.</>}
            </p>
          </div>
          {near !== current.span.id && current.end > current.span.start && (current.span.start > from || current.end < to) && (
            <Button variant="outline" size="sm" className="bg-card" onClick={() => setNear(current.span.id)}>
              Look closer
            </Button>
          )}
        </div>
        {current.span.error !== undefined && (
          <div className="mt-4 flex items-start gap-3 rounded-lg bg-red-soft p-3 ps-4 text-red-ink">
            <p className="min-w-0 flex-1 py-1 font-mono text-xs leading-5.5 wrap-anywhere whitespace-pre-wrap">{current.span.error}</p>
            <CopyButton value={current.span.error} variant="ghost" size="icon" className="size-8 hover:not-data-disabled:bg-transparent" />
          </div>
        )}
        {current.span.details && (
          <dl className="mt-4 grid gap-x-6 gap-y-1.5 @md:grid-cols-[fit-content(30%)_minmax(0,1fr)]">
            {Object.entries(current.span.details).map(([label, value]) => (
              <div key={label} className="contents">
                <dt className="text-muted-foreground @max-md:not-first:mt-1.5">{label}</dt>
                <dd className="max-h-40 overflow-y-auto font-mono text-xs leading-5 wrap-anywhere whitespace-pre-wrap">{String(value)}</dd>
              </div>
            ))}
          </dl>
        )}
      </div>
    </Card>
  );
}

function Finding({ title, look, row, onGo, children }: { title: string; look: string; row: TraceRow; onGo: (row: TraceRow) => void; children: ReactNode }) {
  return (
    <button type="button" onClick={() => onGo(row)} className={cn("flex min-w-0 cursor-pointer flex-col rounded-lg px-4 py-3 text-start outline-ring transition-[scale] focus-visible:outline-2 focus-visible:outline-offset-2 active:scale-[0.99] motion-reduce:transition-none", look)}>
      <span className="text-xs">{title}</span>
      <span className="text-base font-semibold wrap-anywhere">{row.span.name}</span>
      <span className="line-clamp-3 text-balance wrap-anywhere whitespace-pre-line tabular-nums">{children}</span>
    </button>
  );
}

function Loading({ name, className }: { name: string; className?: string }) {
  return (
    <Card aria-busy="true" className={cn("w-full max-w-5xl gap-0 p-0 text-sm", className)}>
      <h2 className="p-4 text-lg leading-7 font-semibold wrap-anywhere sm:p-5">{name}</h2>
      <p role="status" className="sr-only">
        Loading the steps
      </p>
      <div aria-hidden="true" className="grid gap-4 border-t p-4 sm:p-5">
        {[0, 6, 14, 20, 48, 70].map((left, index) => (
          <div key={left} className="grid grid-cols-[2fr_3fr] items-center gap-3">
            <Skeleton className="h-3.5" style={{ width: `${45 + ((index * 17) % 30)}%`, marginInlineStart: `${Math.min(index, 3)}rem` }} />
            <Skeleton className="h-3" style={{ width: `${Math.max(90 - left - index * 4, 12)}%`, marginInlineStart: `${left}%` }} />
          </div>
        ))}
      </div>
    </Card>
  );
}
