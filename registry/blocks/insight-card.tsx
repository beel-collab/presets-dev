"use client";

import { useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Button } from "@/components/presets/button";
import { Card } from "@/components/presets/card";
import { CopyButton } from "@/components/presets/copy-button";
import { EmptyState } from "@/components/presets/empty-state";
import { InsightChart } from "@/components/presets/insight-card-chart";
import { addUp, type Bar, type InsightRow, type InsightUnits, type InsightView, isSame, type LeftOut, type Reading, readView, type Slot, splitText, writeLabel, writeSentence } from "@/components/presets/insight-card-parts";
import { InsightWhy } from "@/components/presets/insight-card-why";
import { InsightWorking } from "@/components/presets/insight-card-working";
import { Skeleton } from "@/components/presets/skeleton";
import { cn } from "@/lib/utils";

export interface InsightCardProps {
  /** What the numbers are about. */
  title: string;
  /** The time the rows are from, such as "Oct 26 to Dec 18". */
  period: string;
  /** Leave it out while you load. */
  rows?: InsightRow[];
  /** The finding first, then the follow-up questions. Leave it out while you load. */
  views?: InsightView[];
  /** What you count, and what is added up for it. */
  units: InsightUnits;
  /** The id of the view to start with. */
  defaultView?: string;
  /** Shows gray shapes, also when the rows or the views are missing. */
  loading?: boolean;
  /** Pass it only when the finding could not be loaded. */
  onRetry?: () => void;
  locale?: string;
  className?: string;
}

const write = (reading: Reading, leftOut: LeftOut[]) => (reading.isThin ? (leftOut.length ? "Too little is left to say anything." : "There is too little here to say anything.") : writeSentence(reading));

/** Scrolls only when it is not on the screen yet. */
const show = (element: HTMLElement | null) => element?.scrollIntoView({ block: "nearest", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "auto" : "smooth" });

/** One finding in plain words and the chart that proves it. Both are worked out from the same rows, so they always agree. */
export function InsightCard({
  title,
  period,
  rows: loadedRows,
  views: loadedViews,
  units,
  defaultView,
  loading,
  onRetry,
  locale = "en-US",
  className,
}: InsightCardProps) {
  const [viewId, setViewId] = useState(defaultView);
  const [leftOut, setLeftOut] = useState<LeftOut[]>([]);
  const [lit, setLit] = useState<Slot["about"]>();
  const [chosen, setChosen] = useState<string>();
  const [isOpen, setOpen] = useState(false);
  const [news, setNews] = useState("");
  const sentence = useRef<HTMLParagraphElement>(null);
  const working = useRef<HTMLDivElement>(null);

  const [rows, views] = [loadedRows ?? [], loadedViews ?? []];
  const view = views.find(({ id }) => id === viewId) ?? views[0];
  const box = cn("@container w-full max-w-5xl gap-0 p-4 text-sm sm:p-5", className);
  if (loading || (!onRetry && !(loadedRows && loadedViews))) return <Loading className={box} />;
  if (onRetry || !view || rows.length === 0)
    return (
      <Card className={box}>
        {onRetry ? (
          <EmptyState kind="error" title="The finding could not be loaded" description="Your numbers are safe. Only this card is missing." action={<Button onClick={onRetry}>Try again</Button>} />
        ) : (
          <EmptyState title="No numbers yet" description="A finding shows up here when there is something to count." />
        )}
      </Card>
    );

  const reading = readView(view, rows, leftOut, units, locale);
  // A reason that is open still belongs to the finding it explains, so the list stays.
  const finding = view.why ? view : views.find(({ why }) => why?.includes(view.id));
  const reasons = (finding?.why ?? []).flatMap((id) => {
    const one = views.find((other) => other.id === id);
    const its = one && readView(one, rows, leftOut, units, locale);
    return its && !its.isThin ? [{ id, reading: its }] : [];
  });
  const questions = views.filter(({ id }) => !finding?.why?.includes(id));
  const used = addUp(rows.filter(({ by }) => !leftOut.some((out) => by[out.by] === out.value)));
  const nameOf = ({ by, value }: LeftOut) => views.find((one) => one.by === by && one.names?.[value])?.names?.[value] ?? writeLabel(value, locale);
  const names = leftOut.map(nameOf);
  const written = write(reading, leftOut);
  const basis = `Based on ${new Intl.NumberFormat(locale).format(used.count)} ${units.count}, ${period}.${names.length ? ` Left out: ${new Intl.ListFormat(locale).format(names)}.` : ""}`;

  function change(next: LeftOut[]) {
    setLeftOut(next);
    setChosen(undefined);
    setNews(write(readView(view, rows, next, units, locale), next));
  }

  function toggle({ id }: Bar) {
    const bar = { by: view.by, value: id };
    change(leftOut.some((out) => isSame(out, bar)) ? leftOut.filter((out) => !isSame(out, bar)) : [...leftOut, bar]);
  }

  /** The button that was pressed goes away, so the sentence takes the focus. */
  function putBack(next: LeftOut[]) {
    flushSync(() => change(next));
    sentence.current?.focus({ preventScroll: true });
  }

  function ask(id: string) {
    const next = views.find((one) => one.id === id)!;
    flushSync(() => {
      setViewId(id);
      setChosen(undefined);
      setLit(undefined);
      setNews(write(readView(next, rows, leftOut, units, locale), leftOut));
    });
    // On phones the questions are under the chart, so the answer may be above the screen.
    show(sentence.current);
  }

  function explain(slot: string) {
    const isSecond = isOpen && chosen === slot;
    flushSync(() => {
      setChosen(isSecond ? undefined : slot);
      setOpen(!isSecond);
    });
    if (!isSecond) show(working.current);
  }

  return (
    <Card className={box}>
      <div className="flex items-start justify-between gap-3">
        <h2 className="flex min-w-0 flex-wrap gap-x-2 text-muted-foreground">
          <span className="font-semibold text-foreground">{title}</span> <span>{period}</span>
        </h2>
        <CopyButton value={`${written} (${basis})`} aria-label="Copy the finding" variant="ghost" size="icon" className="-my-2 -mr-2 pointer-coarse:-my-3 pointer-coarse:size-11" />
      </div>

      <div className="mt-4 grid grid-cols-[minmax(0,1fr)] gap-x-10 gap-y-7 @3xl:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)] @3xl:grid-rows-[auto_1fr]">
        <p ref={sentence} key={view.id} tabIndex={-1} className="rounded-lg text-2xl leading-9 scroll-mt-4 font-semibold tracking-tight text-balance outline-none transition-opacity duration-300 motion-reduce:transition-none @3xl:text-[1.75rem] @3xl:leading-11 starting:opacity-0">
          {reading.isThin
            ? written
            : splitText(reading.template).map(({ text, isSlot }, index) => {
                const slot = isSlot ? reading.slots[text] : undefined;
                if (!slot) return isSlot ? null : text;
                if (!/\d/.test(slot.text) || ["bar", "from", "to"].includes(text))
                  return (
                    <span key={index} className="text-chosen-ink">
                      {slot.text}
                    </span>
                  );
                return (
                  <button
                    key={index}
                    type="button"
                    aria-pressed={isOpen && chosen === text}
                    onClick={() => explain(text)}
                    onPointerEnter={() => setLit(slot.about)}
                    onPointerLeave={() => setLit(undefined)}
                    onFocus={() => setLit(slot.about)}
                    onBlur={() => setLit(undefined)}
                    className={cn(
                      "cursor-pointer rounded-lg px-1.5 leading-8 tabular-nums outline-ring transition-shadow duration-150 hover:ring-2 hover:ring-current/25 focus-visible:outline-2 aria-pressed:ring-2 aria-pressed:ring-current/40 motion-reduce:transition-none",
                      slot.about === "found" ? "bg-chosen text-chosen-ink" : "bg-secondary",
                    )}
                  >
                    {slot.text}
                    <span className="sr-only">, show how it was worked out</span>
                  </button>
                );
              })}
        </p>

        <div className="@3xl:col-start-2 @3xl:row-span-2 @3xl:row-start-1">
          <InsightChart view={view} reading={reading} units={units} lit={lit} onToggle={toggle} locale={locale} />
          {leftOut.length > 0 && (
            <div className="mt-2 flex flex-wrap items-center gap-2 text-muted-foreground transition-opacity duration-200 motion-reduce:transition-none starting:opacity-0">
              <span>Left out:</span>
              {leftOut.map((out, index) => (
                <Button key={`${out.by} ${out.value}`} size="sm" variant="secondary" className="pointer-coarse:h-11" onClick={() => putBack(leftOut.filter((one) => one !== out))}>
                  <span className="sr-only">Put back </span>
                  {names[index]}
                  <svg viewBox="0 0 24 24" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                    <path d="M6 6l12 12M18 6 6 18" />
                  </svg>
                </Button>
              ))}
              {leftOut.length > 1 && (
                <Button size="sm" variant="ghost" className="pointer-coarse:h-11" onClick={() => putBack([])}>
                  Put all back
                </Button>
              )}
            </div>
          )}
          {!reading.isThin && <InsightWorking ref={working} steps={reading.steps} chosen={chosen} basis={basis} isOpen={isOpen} onOpenChange={(next) => (setOpen(next), setChosen(undefined))} />}
        </div>

        {views.length > 1 && (
          <div className="grid content-start gap-y-5">
            <InsightWhy title="Why" reasons={reasons.filter(({ reading }) => reading.isShown)} open={view.id} onOpen={ask} />
            <InsightWhy title="Not the reason" reasons={reasons.filter(({ reading }) => !reading.isShown)} open={view.id} onOpen={ask} />
            <div className={cn(questions.length < 2 && view === questions[0] && "hidden")}>
              <h3 className="text-muted-foreground">Ask about it</h3>
              <ul className={cn("mt-2.5 flex flex-wrap gap-2", !reasons.length && "@3xl:flex-col @3xl:items-start")}>
                {questions.map(({ id, question }) => (
                  <li key={id} className="max-w-full">
                    <button
                      type="button"
                      aria-pressed={id === view.id}
                      onClick={() => ask(id)}
                      className="min-h-8 cursor-pointer rounded-2xl bg-secondary px-3.5 py-1.5 text-left font-medium text-pretty outline-ring outline-offset-2 transition-colors duration-150 hover:bg-secondary/70 focus-visible:outline-2 aria-pressed:bg-primary aria-pressed:text-primary-foreground motion-reduce:transition-none pointer-coarse:min-h-11"
                    >
                      {question}
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        )}
      </div>
      <p role="status" className="sr-only">
        {news}
      </p>
    </Card>
  );
}

function Loading({ className }: { className: string }) {
  return (
    <Card className={className} aria-busy="true">
      <p role="status" className="text-muted-foreground">
        Reading the numbers
      </p>
      <div className="mt-6 grid gap-x-10 gap-y-7 @3xl:grid-cols-[minmax(0,1fr)_minmax(0,1.15fr)]">
        <div className="space-y-3">
          {["w-full", "w-11/12", "w-3/5"].map((width) => (
            <Skeleton key={width} className={cn("h-7", width)} />
          ))}
        </div>
        <div className="flex h-64 items-end gap-2">
          {["h-full", "h-2/5", "h-1/2", "h-2/5", "h-1/3"].map((height, index) => (
            <Skeleton key={index} className={cn("flex-1 rounded-b-none", height)} />
          ))}
        </div>
      </div>
    </Card>
  );
}
