"use client";

import { type ReactNode, useEffect, useEffectEvent, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Button } from "@/components/presets/button";
import { DocumentView, type PageCamera, SpotContext } from "@/components/presets/document-reader-page";
import { ValueRow } from "@/components/presets/document-reader-row";
import { checkSum, type DocumentSum, type DocumentValue, needsCheck, type RawValue, valueWriter } from "@/components/presets/document-reader-values";
import { EmptyState } from "@/components/presets/empty-state";
import { Skeleton } from "@/components/presets/skeleton";
import { TextShimmer } from "@/components/presets/text-shimmer";
import { cn } from "@/lib/utils";

export interface DocumentReaderProps {
  title: string;
  /** What the AI read, in the order of the document. Leave it out while it is still reading. */
  values?: DocumentValue[];
  /** Amounts that have to add up. */
  sums?: DocumentSum[];
  /** The document: one or more DocumentPage, with a Spot at each value. */
  children: ReactNode;
  /** Saves all values, with what people checked and changed. Throw an error when it did not work. */
  onSave: (values: DocumentValue[]) => Promise<unknown>;
  /** The AI is still reading. The document already shows. */
  reading?: boolean;
  /** Pass it only when reading did not work. */
  onRetry?: () => void;
  currency?: string;
  locale?: string;
  className?: string;
}

const none: DocumentValue[] = [];
const noSums: DocumentSum[] = [];

/** What an AI read, beside the document it comes from. */
export function DocumentReader({
  title,
  values: given,
  sums = noSums,
  children,
  onSave,
  reading: isReading,
  onRetry,
  currency = "USD",
  locale = "en-US",
  className,
}: DocumentReaderProps) {
  const first = given ?? none;
  const reading = isReading || !given;
  const [loaded, setLoaded] = useState(first);
  const [values, setValues] = useState(first);
  // The first one to check is open from the start, so people see what to do.
  const [active, setActive] = useState(() => first.find(needsCheck)?.id);
  const [saving, setSaving] = useState<"no" | "busy" | "failed" | "done">("no");
  const [news, setNews] = useState("");
  // New values from outside. The same ones in a new array must not drop what people checked.
  if (loaded !== first && JSON.stringify(loaded) !== JSON.stringify(first)) {
    setLoaded(first);
    setValues(first);
    setActive(first.find(needsCheck)?.id);
    setSaving("no");
  }
  const root = useRef<HTMLDivElement>(null);
  const camera = useRef<PageCamera>(null);
  /** Counts what people changed, so an answer for older values is not taken for the newest. */
  const turn = useRef(0);
  const line = useRef(Promise.resolve());
  const saveButton = useRef<HTMLButtonElement>(null);

  const write = valueWriter(locale, currency);
  const open = values.filter(needsCheck);
  const changed = values.filter(({ before }) => before !== undefined).length;
  const groups = [...new Set(values.map(({ group }) => group))];
  const isReady = !reading && !onRetry;

  // On a phone the whole page is too small to read, so it starts at the first value to check.
  const start = useEffectEvent(() => {
    if (active !== undefined && root.current && root.current.offsetWidth < 768) camera.current?.show(active);
  });
  useEffect(() => {
    if (!isReady) return;
    // One frame later the page knows how wide it is.
    const frame = requestAnimationFrame(() => start());
    return () => cancelAnimationFrame(frame);
  }, [isReady]);

  function show(id: string, isFromPage = false) {
    flushSync(() => setActive(id));
    camera.current?.show(id);
    const row = root.current?.querySelector<HTMLElement>(`[data-value="${CSS.escape(id)}"]`);
    row?.focus({ preventScroll: true });
    // In the list, people are already at the row they pressed.
    if (isFromPage) row?.closest("li")?.scrollIntoView({ block: "nearest", behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  }

  const toggle = (id: string) => (active === id ? setActive(undefined) : show(id));

  function check(one: DocumentValue, value: RawValue) {
    const original = one.before === undefined ? one.value : one.before;
    const next = values.map((other) => (other.id === one.id ? { ...one, value, isChecked: true, before: value === original ? undefined : original } : other));
    const at = values.indexOf(one);
    const goal = [...next.slice(at), ...next.slice(0, at)].find(needsCheck);
    const left = next.filter(needsCheck).length;
    turn.current++;
    flushSync(() => {
      setValues(next);
      setSaving("no");
      setNews(`${one.label} is ${write(one.kind, value)}. ${left > 0 ? `${left} left to check.` : "Everything is checked."}`);
      if (!goal) setActive(undefined);
    });
    if (goal) return show(goal.id, true);
    camera.current?.showAll();
    saveButton.current?.focus({ preventScroll: true });
  }

  function finish() {
    if (open[0]) return show(open[0].id, true);
    if (saving === "busy") return;
    const mine = turn.current;
    setSaving("busy");
    line.current = line.current.then(async () => {
      try {
        await onSave(values);
        if (mine !== turn.current) return;
        setSaving("done");
        setNews("Saved.");
      } catch {
        if (mine === turn.current) setSaving("failed");
      }
    });
  }

  return (
    <div ref={root} className={cn("@container w-full max-w-5xl overflow-clip rounded-xl border border-transparent bg-card shadow-(--shadow-box) text-sm text-card-foreground", className)}>
      <div className="grid grid-cols-[minmax(0,1fr)] @3xl:h-[44rem] @3xl:grid-cols-[minmax(0,1fr)_21rem]">
        <SpotContext
          value={{
            active: isReady ? active : undefined,
            unsure: open.map(({ id }) => id),
            labels: isReady ? Object.fromEntries(values.map(({ id, label }) => [id, label])) : {},
            onPick: (id) => show(id, true),
          }}
        >
          {/* On a phone the document stays in sight while people go through the values. */}
          <DocumentView camera={camera} label={`The document: ${title}`} className="@max-3xl:sticky @max-3xl:top-(--header-height,0px) @max-3xl:z-10 @max-3xl:h-80 @max-3xl:border-b">
            {children}
          </DocumentView>
        </SpotContext>

        <div className="flex min-h-0 min-w-0 flex-col @3xl:border-l">
          <div className="px-4 pt-4 pb-3">
            <h2 className="text-lg leading-6 font-semibold text-pretty">{title}</h2>
            {reading ? (
              <p role="status" className="mt-0.5">
                <TextShimmer>Reading the document</TextShimmer>
              </p>
            ) : (
              !onRetry && <p className="mt-0.5 text-pretty text-muted-foreground tabular-nums">{summary(values.length, open.length)}</p>
            )}
          </div>
          <div className="min-h-0 flex-1 overflow-y-auto overscroll-contain px-2 pb-4">
            {onRetry ? (
              <EmptyState
                kind="error"
                title="The document could not be read"
                description="It is still here. You can try once more, or upload a sharper picture."
                action={
                  <Button variant="secondary" onClick={onRetry}>
                    Try again
                  </Button>
                }
              />
            ) : reading ? (
              <div aria-hidden="true" className="grid gap-5 px-3 pt-3">
                {[40, 55, 35, 60, 45, 38].map((width) => (
                  <div key={width} className="grid gap-2">
                    <Skeleton className="h-2.5 w-20" />
                    <Skeleton className="h-3.5" style={{ width: `${width}%` }} />
                  </div>
                ))}
              </div>
            ) : (
              groups.map((group, index) => (
                <section key={group ?? index} aria-label={group} className={cn(index > 0 && "mt-4")}>
                  {group && <h3 className="px-3 pt-1 pb-1 font-semibold">{group}</h3>}
                  <ValueList values={values} group={group} sums={sums} active={active} onOpen={toggle} onCheck={check} currency={currency} locale={locale} />
                </section>
              ))
            )}
          </div>
          {isReady && values.length > 0 && (
            <div className="sticky bottom-0 z-10 flex flex-wrap items-center gap-x-4 gap-y-2 border-t bg-card px-4 py-3.5">
              <p role={saving === "failed" ? "alert" : undefined} className={cn("min-w-0 flex-1 text-pretty text-muted-foreground tabular-nums", saving === "failed" && "text-destructive")}>
                {saving === "failed" ? "It was not saved. Try again." : saving === "done" ? `Saved${changed ? `, with ${changed} corrected` : ""}.` : open.length > 0 ? `${open.length} left` : changed > 0 ? `${changed} corrected` : "All checked"}
              </p>
              <Button ref={saveButton} className="pointer-coarse:h-11" loading={saving === "busy"} disabled={saving === "done"} focusableWhenDisabled onClick={finish}>
                {open.length > 0 ? "Check next" : saving === "done" ? "Saved" : "Save"}
              </Button>
            </div>
          )}
          <p role="status" className="sr-only">
            {news}
          </p>
        </div>
      </div>
    </div>
  );
}

interface ValueListProps {
  values: DocumentValue[];
  group?: string;
  sums: DocumentSum[];
  active?: string;
  onOpen: (id: string) => void;
  onCheck: (value: DocumentValue, raw: RawValue) => void;
  currency: string;
  locale: string;
}

/** The values of one group, and the sums that end in it. */
function ValueList({ values, group, sums, active, onOpen, onCheck, currency, locale }: ValueListProps) {
  const write = valueWriter(locale, currency);
  const list = values.filter((value) => value.group === group);
  /** Whether the first sum with this value would add up with another reading of it. */
  function fits(id: string, raw: RawValue) {
    const sum = sums.find(({ parts, total }) => [...parts, total].includes(id));
    return sum && checkSum(sum, values, id, raw)?.fits;
  }
  return (
    <>
      <ul className="grid grid-cols-[minmax(0,1fr)] gap-0.5">
        {list.map((value) => (
          <ValueRow
            key={value.id}
            value={value}
            isOpen={active === value.id}
            write={(raw) => write(value.kind, raw)}
            fits={(raw) => fits(value.id, raw)}
            onOpen={() => onOpen(value.id)}
            onCheck={(raw) => onCheck(value, raw)}
            currency={currency}
            locale={locale}
          />
        ))}
      </ul>
      {sums
        .filter(({ total }) => list.some(({ id }) => id === total))
        .map((sum) => (
          <SumLine key={sum.total} result={checkSum(sum, values)} write={(amount) => write("amount", amount)} />
        ))}
    </>
  );
}

function summary(all: number, open: number) {
  if (all === 0) return "Nothing was found in this document.";
  if (open === 0) return `${all} ${all === 1 ? "value" : "values"}, all checked or sure.`;
  return `${all} ${all === 1 ? "value" : "values"}. ${open} ${open === 1 ? "needs" : "need"} a look from you.`;
}

/** Says with real numbers whether the amounts add up. It follows every correction. */
function SumLine({ result, write }: { result: ReturnType<typeof checkSum>; write: (amount: number) => string }) {
  if (!result) return null;
  const { amounts, added, total, fits } = result;
  return (
    <p role="status" className={cn("mx-3 mt-2 flex items-start gap-2 rounded-lg px-3 py-2.5 text-pretty tabular-nums transition-colors duration-300 motion-reduce:transition-none", fits ? "bg-green-soft text-green-ink" : "bg-orange-soft text-orange-ink")}>
      <svg viewBox="0 0 24 24" className="mt-0.5 size-4 shrink-0" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d={fits ? "m5 12.5 4.5 4.5L19 7" : "M5 9.5h14M5 14.5h14M16 5 8 19"} />
      </svg>
      <span>
        {amounts.map(write).join(" + ")} = {write(added)}
        {fits ? ". It adds up." : `, but the total is ${write(total)}.`}
      </span>
    </p>
  );
}
