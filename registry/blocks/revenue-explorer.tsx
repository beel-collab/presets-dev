"use client";

import { useId, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { AnimatedCounter } from "@/components/presets/animated-counter";
import { Button } from "@/components/presets/button";
import { Card } from "@/components/presets/card";
import { writeShare } from "@/components/presets/chart-math";
import { EmptyState } from "@/components/presets/empty-state";
import { Levels } from "@/components/presets/revenue-explorer-levels";
import { ChangeBadge, PartList } from "@/components/presets/revenue-explorer-parts";
import { levelOf, type RevenueRow, type Step, walkable } from "@/components/presets/revenue-explorer-sums";
import { SegmentedControl } from "@/components/presets/segmented-control";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/presets/select";
import { Skeleton } from "@/components/presets/skeleton";

export interface RevenueExplorerProps {
  /** The name of the whole, at the start of the path. */
  title?: string;
  /** Leave it out while you load. */
  rows?: RevenueRow[];
  /** The time the numbers are about, and after it one or more earlier times to compare with. Leave it out while you load. */
  periods?: string[];
  /** How the money can be split. The first one is open at the start. Without it, all names in the first row. */
  splits?: string[];
  format?: Intl.NumberFormatOptions;
  /** The parts that are open at first, from the whole down. Without it, people start with the whole. */
  start?: Step[];
  /** Shows gray shapes, also when the rows or the periods are missing. */
  loading?: boolean;
  /** Says that loading did not work. */
  failed?: boolean;
  onRetry?: () => void;
  locale?: string;
}

const euros = { style: "currency", currency: "EUR", maximumFractionDigits: 0 } as const;

export function RevenueExplorer({ title = "All revenue", rows, periods, splits = Object.keys(rows?.[0]?.from ?? {}), format = euros, start = [], loading, failed, onRetry, locale = "en-US" }: RevenueExplorerProps) {
  /** The parts that people opened, from the whole down. Before that, `start` counts, also when it comes after loading. */
  const [steps, setSteps] = useState<Step[]>();
  const [split, setSplit] = useState(splits[0]);
  const [compared, setCompared] = useState(1);
  const [pointed, setPointed] = useState<string>();
  const [grown, setGrown] = useState<number>();
  const comparedId = useId();
  const heading = useRef<HTMLHeadingElement>(null);
  const card = useRef<HTMLDivElement>(null);

  if (loading || failed || !rows || !periods || !rows.some(({ amounts }) => amounts[0] > 0) || splits.length === 0)
    return <Without title={title} loading={loading || (!failed && !(rows && periods))} failed={failed} onRetry={onRetry} />;

  // The last bar needs a split that is not used yet.
  const path = walkable(rows, steps ?? start).slice(0, splits.length - 1);
  const unused = splits.filter((by) => !path.some((step) => step.by === by));
  const by = unused.includes(split) ? split : unused[0];
  const against = periods[compared] ? compared : 1;
  const levels = [...path, { by, name: undefined }].map((step, index) => levelOf(rows, path.slice(0, index), step.by, against, step.name));
  const level = levels[levels.length - 1];
  const canOpen = unused.length > 1;
  const color = path.length ? levels[0].pieces.findIndex(({ name }) => name === path[0].name) : undefined;
  const name = path.at(-1)?.name ?? title;
  const write = new Intl.NumberFormat(locale, format).format;
  const share = (part: { share: number; now: number }) => writeShare(part.share, part.now, locale);
  const shareOfAll = level.now / levels[0].now;

  /** Opens a part. Further up it takes the place of the open one, and the steps below it stay where they still lead to something. */
  function open(at: number, part: string) {
    const below = path.slice(at + 1);
    flushSync(() => {
      setSteps([...path.slice(0, at), { by: levels[at].by, name: part }, ...below]);
      setGrown(at === path.length ? at + 1 : undefined);
      setPointed(undefined);
    });
    // The button that was pressed is gone, or turned into the open part.
    heading.current?.focus();
  }

  function goTo(depth: number) {
    const left = path[depth];
    flushSync(() => {
      setSteps(path.slice(0, depth));
      setSplit(left.by);
      setPointed(undefined);
    });
    // Back at the part people came out of.
    (card.current?.querySelector<HTMLElement>(`button[data-part="${CSS.escape(left.name)}"]`) ?? heading.current)?.focus({ preventScroll: true });
  }

  return (
    <Card
      ref={card}
      onKeyDown={(event) => {
        if (event.key === "Escape" && path.length && card.current?.contains(event.target as Node)) goTo(path.length - 1);
      }}
      className="@container w-full max-w-4xl gap-0 p-0"
    >
      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-4 p-4 pb-0 @lg:p-5 @lg:pb-0">
        <div className="min-w-0">
          <nav aria-label="Path">
            <ol className="flex flex-wrap items-center text-sm">
              {[title, ...path.map((step) => step.name)].map((part, index) => (
                <li key={index} className="flex min-w-0 items-center">
                  {index > 0 && (
                    <svg viewBox="0 0 24 24" className="size-3.5 shrink-0 text-muted-foreground" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="m9 6 6 6-6 6" />
                    </svg>
                  )}
                  {index < path.length ? (
                    <button type="button" onClick={() => goTo(index)} className="h-7 max-w-48 cursor-pointer truncate rounded-(--radius-button) px-1.5 text-muted-foreground outline-ring transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-2 in-[li:first-child]:-ml-1.5 pointer-coarse:h-9">
                      {part}
                    </button>
                  ) : (
                    <span aria-current="page" className={index ? "max-w-64 truncate px-1.5 font-medium" : "leading-7 font-medium"}>
                      {part}
                    </span>
                  )}
                </li>
              ))}
            </ol>
          </nav>
          <div className="mt-1 flex flex-wrap items-center gap-x-3">
            <p className="text-4xl leading-11 font-semibold tracking-tight">
              <AnimatedCounter value={level.now} format={format} locale={locale} />
            </p>
            {periods.length > 1 && level.now !== level.before && <ChangeBadge now={level.now} before={level.before} locale={locale} />}
          </div>
          <p className="mt-1 text-sm leading-6 text-muted-foreground tabular-nums">
            {path.length > 0 && `${writePart(shareOfAll, locale)} of the whole in `}
            {periods[0]}
          </p>
        </div>
        {periods.length > 1 && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground @max-lg:w-full">
            <span id={comparedId}>Compared with</span>
            {periods.length > 2 ? (
              <Select value={against} onValueChange={(value) => value !== null && setCompared(value)} items={Object.fromEntries(periods.map((period, index) => [index, period]))}>
                <SelectTrigger aria-labelledby={comparedId} className="w-44 text-foreground @max-lg:flex-1">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {periods.slice(1).map((period, index) => (
                    <SelectItem key={period} value={index + 1}>
                      {period}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            ) : (
              periods[1]
            )}
          </div>
        )}
      </div>

      <div className="px-4 pt-5 pb-6 @lg:px-5">
        <Levels levels={levels} color={color} grown={grown} pointed={pointed} onPoint={setPointed} onOpen={open} canOpen={canOpen} write={write} writeShare={share} />
      </div>

      <section className="border-t px-2 pt-4 pb-3 @lg:px-3">
        <div className="mb-3 flex min-h-9 flex-wrap items-center justify-between gap-x-6 gap-y-2 px-3">
          <h3 ref={heading} tabIndex={-1} className="min-w-0 font-semibold wrap-anywhere outline-none">
            {name} by {by.toLowerCase()}
            <span className="sr-only">
              , {write(level.now)} in {periods[0]}
            </span>
          </h3>
          {unused.length > 1 && <SegmentedControl aria-label="Split by" value={by} onValueChange={setSplit} options={unused.map((value) => ({ value, label: value }))} className="@max-lg:w-full" />}
        </div>
        <PartList
          key={`${path.map((step) => step.name).join("/")} ${by}`}
          level={level}
          color={color}
          compared={periods[against]}
          pointed={pointed}
          onPoint={setPointed}
          onOpen={canOpen ? (part) => open(path.length, part) : undefined}
          write={write}
          writeShare={share}
          locale={locale}
        />
      </section>
    </Card>
  );
}

const writePart = (share: number, locale: string) => writeShare(Math.round(share * 100), share, locale);

/** What shows while there is no money to split: loading, a problem, or nothing yet. */
function Without({ title, loading, failed, onRetry }: Pick<RevenueExplorerProps, "title" | "loading" | "failed" | "onRetry">) {
  return (
    <Card aria-busy={loading} className="@container w-full max-w-4xl gap-0 p-0">
      <h2 className="p-4 pb-0 text-sm leading-7 font-medium @lg:p-5 @lg:pb-0">{title}</h2>
      {loading ? (
        <div className="px-4 pb-6 @lg:px-5">
          <span role="status" className="sr-only">
            Loading the revenue
          </span>
          <Skeleton className="mt-2 h-9 w-40" />
          <Skeleton className="mt-4 h-3.5 w-28" />
          <div className="mt-11 flex gap-0.5">
            {[42, 27, 19, 12].map((width) => (
              <Skeleton key={width} className="h-12" style={{ width: `${width}%` }} />
            ))}
          </div>
          <div className="mt-10 flex flex-col gap-6">
            {[60, 45, 52, 38].map((width) => (
              <Skeleton key={width} className="h-3.5" style={{ width: `${width}%` }} />
            ))}
          </div>
        </div>
      ) : (
        <EmptyState
          kind={failed ? "error" : "first"}
          title={failed ? "The revenue did not load" : "No revenue in this time"}
          description={failed ? "Check your connection and try again." : "You see where it comes from after the first sale."}
          action={
            failed &&
            onRetry && (
              <Button variant="secondary" onClick={onRetry}>
                Try again
              </Button>
            )
          }
        />
      )}
    </Card>
  );
}
