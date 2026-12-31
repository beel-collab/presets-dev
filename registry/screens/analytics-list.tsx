"use client";

import { type KeyboardEvent, type ReactElement, type RefObject, useLayoutEffect, useRef, useState } from "react";
import type { Metric, ReportRow } from "@/components/presets/analytics-report";
import { Button } from "@/components/presets/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/presets/dialog";
import { SearchField } from "@/components/presets/search-field";
import { cn } from "@/lib/utils";

/** How many rows a list shows before people ask for all of them. */
const short = 7;

export interface AnalyticsListProps {
  title: string;
  rows: ReportRow[];
  metric: Metric;
  /** The values that everything is filtered by. */
  chosen: string[];
  onToggle: (name: string) => void;
  compare: boolean;
  locale: string;
}

/** One list. Its bars show the metric that is open, and pressing a row filters the whole page by it. */
export function AnalyticsList(props: AnalyticsListProps) {
  const { metric, chosen } = props;
  const rows = sort(props.rows, metric);
  // Something people filter by stays in view, also when it is far down.
  const shown = rows.filter(({ name }, index) => index < short || chosen.includes(name));

  return (
    <div className="-mx-2">
      <Rows {...props} rows={shown} largest={largestOf(rows, metric)} />
      {rows.length > short && (
        <AllRows {...props}>
          <Button variant="ghost" size="sm" className="mt-1 px-2 text-muted-foreground">
            All {rows.length}
          </Button>
        </AllRows>
      )}
    </div>
  );
}

/** Every row, with a search, in a dialog. The child is the button that opens it. */
export function AllRows({ children, ...props }: AnalyticsListProps & { children: ReactElement }) {
  return (
    <Dialog>
      <DialogTrigger render={children} />
      <DialogContent className="h-[34rem] gap-4">
        <All {...props} rows={sort(props.rows, props.metric)} />
      </DialogContent>
    </Dialog>
  );
}

function All({ rows, ...props }: AnalyticsListProps) {
  const [search, setSearch] = useState("");
  const found = rows.filter(({ name }) => name.toLowerCase().includes(search.trim().toLowerCase()));
  return (
    <>
      <DialogHeader>
        <DialogTitle>{props.title}</DialogTitle>
      </DialogHeader>
      <SearchField aria-label="Search" placeholder="Search" value={search} onValueChange={setSearch} />
      <div className="-mx-2 min-h-0 flex-1 overflow-y-auto">
        <Rows {...props} rows={found} largest={largestOf(rows, props.metric)} />
        <p role="status" className="px-2 text-sm text-muted-foreground">
          {found.length === 0 && `Nothing matches “${search.trim()}”.`}
        </p>
      </div>
    </>
  );
}

function sort(rows: ReportRow[], { of }: Metric) {
  return rows.toSorted((a, b) => (of(b.now) ?? -1) - (of(a.now) ?? -1) || b.now.visits - a.now.visits || a.name.localeCompare(b.name));
}

const largestOf = (rows: ReportRow[], { of }: Metric) => Math.max(...rows.map(({ now }) => of(now) ?? 0), 0);

function Rows({ title, rows, metric, chosen, onToggle, compare, locale, largest }: AnalyticsListProps & { largest: number }) {
  const [tabStop, setTabStop] = useState<string>();
  const list = useRef<HTMLUListElement>(null);
  const write = new Intl.NumberFormat(locale, metric.format).format;
  const writeValue = (value: number | null) => (value === null ? "None" : write(value));
  // All numbers are equally wide, so all bars have the same length to fill.
  const digits = Math.max(...rows.map(({ now }) => writeValue(metric.of(now)).length));
  const stop = rows.some(({ name }) => name === tabStop) ? tabStop : rows[0]?.name;
  useRowMotion(list, rows.map(({ name }) => name).join("\n"));

  function onKeyDown(event: KeyboardEvent<HTMLElement>) {
    const all = [...event.currentTarget.querySelectorAll<HTMLElement>("button")];
    const at = all.indexOf(event.target as HTMLElement);
    const next = { ArrowDown: all[at + 1], ArrowUp: all[at - 1], Home: all[0], End: all.at(-1) }[event.key];
    if (!next) return;
    event.preventDefault();
    next.focus();
  }

  if (rows.length === 0) return <p className="px-2 py-1.5 text-sm text-muted-foreground">Nothing in these days</p>;

  return (
    <ul ref={list} aria-label={title} onKeyDown={onKeyDown} className="space-y-px">
      {rows.map(({ name, now, before }) => {
        const value = metric.of(now);
        const isChosen = chosen.includes(name);
        return (
          <li key={name} data-row={name}>
            <button
              type="button"
              data-value={name}
              aria-pressed={isChosen}
              tabIndex={name === stop ? 0 : -1}
              onFocus={() => setTabStop(name)}
              onClick={() => onToggle(name)}
              className={cn(
                "relative flex h-8 w-full cursor-pointer items-center gap-3 overflow-hidden rounded-md px-2 text-left text-sm outline-ring transition-[color,background-color,opacity] hover:bg-accent focus-visible:outline-2 focus-visible:-outline-offset-2 motion-reduce:transition-none @max-3xl/analytics:h-11",
                // The others step back, but people can still read and add them.
                chosen.length > 0 && !isChosen && "text-muted-foreground",
              )}
            >
              {/* The bar ends before the numbers, so it never runs through them. */}
              <span className="relative -ml-2 flex min-w-0 flex-1 items-center gap-3 self-stretch pl-2">
                <span
                  aria-hidden="true"
                  className={cn(
                    "absolute inset-0 bg-chart-1/15 transition-[clip-path,opacity] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none",
                    chosen.length > 0 && !isChosen && "opacity-40",
                  )}
                  style={{ clipPath: `inset(0 ${100 - (largest ? ((value ?? 0) / largest) * 100 : 0)}% 0 0 round 6px)` }}
                />
                <span className={cn("relative min-w-0 flex-1 truncate", isChosen && "font-semibold")}>{name}</span>
                {isChosen && (
                  <svg viewBox="0 0 24 24" className="relative size-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M20 6 9 17l-5-5" />
                  </svg>
                )}
              </span>
              <span className="shrink-0 text-right tabular-nums" style={{ width: `${digits}ch` }}>
                {writeValue(value)}
              </span>
              {compare && <Change now={value} before={metric.of(before)} locale={locale} className="w-14 shrink-0 justify-end" />}
            </button>
          </li>
        );
      })}
    </ul>
  );
}

const looks = { Up: "text-green-ink", Down: "text-red-ink", Same: "text-muted-foreground" };

/** How much a number changed. An arrow and a word say the direction too, never only the color. */
export function Change({ now, before, locale, isPill, className }: { now: number | null; before: number | null; locale: string; isPill?: boolean; className?: string }) {
  const share = now !== null && before ? now / before - 1 : undefined;
  const direction = share && Math.abs(share) >= 0.0005 ? (share > 0 ? "Up" : "Down") : undefined;
  const percent = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: Math.abs(share ?? 0) < 0.1 ? 1 : 0 });
  // Nobody can picture 5,120%. From ten times as much, it says how many times.
  const text = share === undefined ? (now ? "New" : "None") : share >= 9 ? `${new Intl.NumberFormat(locale, { maximumFractionDigits: 0 }).format(share + 1)}×` : percent.format(Math.abs(share));
  return (
    <span className={cn("inline-flex items-center gap-1 text-xs whitespace-nowrap tabular-nums", looks[direction ?? "Same"], isPill && cn("rounded-full px-2 py-0.5 font-medium", direction === "Up" ? "bg-green-soft" : direction ? "bg-red-soft" : "bg-secondary"), className)}>
      {direction && (
        <>
          <svg viewBox="0 0 24 24" className={cn("size-3", direction === "Down" && "rotate-90")} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M7 17 17 7M8 7h9v9" />
          </svg>
          <span className="sr-only">{direction}</span>
        </>
      )}
      {share !== undefined && !direction ? "Same" : text}
    </span>
  );
}

/** When the order changes, the rows glide to their new place. */
function useRowMotion(list: RefObject<HTMLElement | null>, order: string) {
  const before = useRef(new Map<string, number>());

  useLayoutEffect(() => {
    const rows = [...(list.current?.querySelectorAll<HTMLElement>("[data-row]") ?? [])];
    const last = before.current;
    before.current = new Map(rows.map((row) => [row.dataset.row ?? "", row.offsetTop]));
    if (last.size === 0 || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    for (const row of rows) {
      const from = last.get(row.dataset.row ?? "");
      const options = { duration: 300, easing: "cubic-bezier(0.16, 1, 0.3, 1)" };
      if (from === undefined) row.animate({ opacity: [0, 1] }, options);
      else if (from !== row.offsetTop) row.animate({ transform: [`translateY(${from - row.offsetTop}px)`, "none"] }, options);
    }
  }, [list, order]);
}
