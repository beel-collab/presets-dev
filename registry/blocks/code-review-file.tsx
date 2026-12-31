"use client";

import { Fragment, type ReactNode, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Button } from "@/components/presets/button";
import { Checkbox } from "@/components/presets/checkbox";
import { Composer } from "@/components/presets/code-review-composer";
import { Line } from "@/components/presets/code-review-line";
import { codeAt, foldRows, isIn, readRows, type Row, rowOf } from "@/components/presets/code-review-lines";
import { type Picked, usePickLines } from "@/components/presets/code-review-pick";
import type { Review } from "@/components/presets/code-review-state";
import { Thread } from "@/components/presets/code-review-thread";
import { fileName, placeName, type ReviewFile, type ReviewPlace } from "@/components/presets/code-review-types";
import { cn } from "@/lib/utils";

/** A file with more lines to show than this starts cut off, so it cannot slow down the page. */
const longFile = 400;

export interface FileViewProps {
  file: ReviewFile;
  review: Review;
  isCurrent: boolean;
  /** Only where there is room for all files. On phones there is one file at a time, and it is always open. */
  isFolded: boolean;
  onFold: () => void;
  onView: () => void;
  /** Phones have a button for this at the end of the file. */
  onNext?: () => void;
  picked?: Picked;
  onPick: (picked: Picked | undefined) => void;
  onWrite: (place: ReviewPlace) => void;
  canApply: boolean;
  locale: string;
}

export function FileView({ file, review, isCurrent, isFolded, onFold, onView, onNext, picked, onPick, onWrite, canApply, locale }: FileViewProps) {
  const lines = useRef<HTMLDivElement>(null);
  const [opened, setOpened] = useState<Set<string>>(new Set());
  const [showsAll, setShowsAll] = useState(false);
  const [stop, setStop] = useState<string>();
  const { path, before, after, movedFrom, viewed } = file;

  const edits = JSON.stringify(review.editsOf(path));
  const rows = useMemo(() => readRows({ path, before, after }, JSON.parse(edits)), [path, before, after, edits]);
  useWriteIn(lines, rows);

  const threads = review.threads.filter((thread) => thread.path === path);
  const boxes = Object.entries(review.writing).flatMap(([key, { place, ...words }]) => (place?.path === path ? [{ key, place, words }] : []));
  const places = [...threads, ...boxes.map(({ place }) => place)];
  const under = places.map((place) => rowOf(rows, place));
  // Comments made here do not open more lines, or the page would jump while people write.
  const all = foldRows(
    rows,
    (row) => threads.some((thread) => !review.isNew(thread) && isIn(row, thread)),
    (row) => opened.has(row.key) || under.includes(row.key) || places.some((place) => isIn(row, place)),
  );
  const last = all.findLastIndex((item) => !Array.isArray(item) && under.includes(item.key));
  const shown = showsAll ? all : all.slice(0, Math.max(longFile, last + 10));
  const cut = all.slice(shown.length).flat();
  const drawn = shown.filter((item): item is Row => !Array.isArray(item));
  const tabStop = drawn.some(({ key }) => key === stop) ? stop : drawn[0]?.key;
  const handlers = usePickLines({ path, rows, picked, onPick, onWrite });

  const added = rows.filter(({ kind }) => kind === "added").length;
  const removed = rows.filter(({ kind }) => kind === "removed").length;
  const folder = path.slice(0, Math.max(path.lastIndexOf("/"), 0));
  const isText = before !== undefined || after !== undefined;
  const where = movedFrom ? `Was ${movedFrom}` : before === undefined && isText ? `New in ${folder || "the main folder"}` : after === undefined && isText ? `Deleted from ${folder || "the main folder"}` : folder;

  function open(part: Row[]) {
    setOpened(new Set([...opened, ...part.map(({ key }) => key)]));
    // The button that was pressed is gone or moved, so the first new line takes the focus.
    requestAnimationFrame(() => focusLine(lines.current, part[0].key));
  }

  function closeBox(place: ReviewPlace, done: () => void) {
    done();
    requestAnimationFrame(() => focusLine(lines.current, rowOf(rows, place)));
  }

  return (
    <section data-file={path} aria-label={path} className={cn("scroll-mt-(--top) border-t first:border-t-0 @max-2xl:border-t-0", !isCurrent && "@max-2xl:hidden")}>
      <header className={cn("sticky top-(--top) z-1 flex min-h-14 items-center gap-2 border-b bg-muted px-4 py-1 @2xl:min-h-12 @2xl:pl-2", isFolded && "@2xl:border-b-0")}>
        <button
          type="button"
          aria-expanded={!isFolded}
          aria-label={`Lines of ${fileName(path)}`}
          onClick={onFold}
          className="hidden size-7 shrink-0 cursor-pointer place-items-center rounded-(--radius-button) text-muted-foreground outline-ring hover:text-foreground focus-visible:outline-2 @2xl:grid"
        >
          <svg className={cn("size-4 transition-[rotate] duration-150 motion-reduce:transition-none", !isFolded && "rotate-90")} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="m9 6 6 6-6 6" />
          </svg>
        </button>
        <div className="flex min-w-0 flex-1 flex-col gap-x-2.5 text-sm @2xl:flex-row @2xl:items-baseline">
          <h3 tabIndex={-1} data-title="" className="max-w-full truncate rounded-sm font-semibold outline-ring focus-visible:outline-2 @2xl:shrink-0">
            {fileName(path)}
          </h3>
          <span title={movedFrom ?? path} className="min-w-0 truncate text-xs text-muted-foreground">
            {where}
          </span>
        </div>
        <Counts added={added} removed={removed} />
        <label className="ml-1 flex min-h-11 cursor-pointer items-center gap-2 text-xs text-muted-foreground select-none @2xl:min-h-6">
          <Checkbox checked={Boolean(viewed)} onCheckedChange={onView} aria-keyshortcuts="V" />
          Viewed
        </label>
      </header>

      <div className={cn(isFolded && "@2xl:hidden")}>
        <div
          ref={lines}
          translate="no"
          {...handlers}
          onFocus={(event) => {
            const key = event.target.closest("[data-line]")?.getAttribute("data-line");
            if (key) setStop(key);
          }}
          className={cn("py-1 font-mono text-sm/6 [tab-size:2]", picked?.isDragging && "select-none")}
        >
          {!isText ? (
            <Note>This file is not text, so its lines cannot be shown.</Note>
          ) : rows.length === 0 ? (
            <Note>This file is empty.</Note>
          ) : (
            added + removed === 0 && <Note>{movedFrom ? "Only the path changed. The lines are the same." : "No line changed."}</Note>
          )}
          {shown.map((item, index) => {
            if (Array.isArray(item)) return <Gap key={`gap ${item[0].key}`} rows={item} isFirst={index === 0} isLast={index === shown.length - 1} onOpen={open} />;
            const isPicked = (picked && isIn(item, picked)) || boxes.some(({ place }) => isIn(item, place));
            const isCommented = threads.some((thread) => !thread.resolved && isIn(item, thread));
            return (
              <Fragment key={item.key}>
                <Line row={item} isStop={item.key === tabStop} mark={isPicked ? "picked" : isCommented ? "commented" : undefined} />
                {threads.map((thread) => under[threads.indexOf(thread)] === item.key && <Thread key={thread.id} {...{ thread, file, review, canApply, locale }} />)}
                {boxes.map(
                  ({ key, place, words }) =>
                    rowOf(rows, place) === item.key && (
                      <div
                        key={key}
                        data-box={key}
                        className="my-1.5 scroll-my-20 border-y bg-popover p-4 font-sans transition-[opacity,translate] duration-200 @2xl:mr-4 @2xl:ml-19 @2xl:max-w-2xl @2xl:rounded-xl @2xl:border @2xl:shadow-sm motion-reduce:transition-none starting:-translate-y-1.5 starting:opacity-0"
                      >
                        <p className="mb-2 text-xs text-muted-foreground">
                          {placeName(place)}
                          {place.side === "before" && ", before the change"}
                        </p>
                        <Composer
                          label={`Comment on ${placeName(place).toLowerCase()}`}
                          words={words}
                          original={place.side === "after" ? codeAt(file, place) : undefined}
                          action="Add comment"
                          changed={review.isWritten({ ...words, place })}
                          onChange={(next) => review.type(key, next)}
                          onSave={() => closeBox(place, () => review.add(key))}
                          onCancel={() => closeBox(place, () => review.cancel(key, review.isWritten({ ...words, place })))}
                        />
                      </div>
                    ),
                )}
              </Fragment>
            );
          })}
        </div>
        {cut.length > 0 && (
          <div className="border-t p-2 text-center">
            <Button variant="ghost" size="sm" className="text-muted-foreground" onClick={() => (setShowsAll(true), open(cut.slice(0, 1)))}>
              Show the other {cut.length} lines
            </Button>
          </div>
        )}
        <div className="border-t p-3 @2xl:hidden">
          <Button
            variant="secondary"
            className="h-10 pointer-coarse:h-11 w-full"
            onClick={() => {
              if (!viewed) onView();
              onNext?.();
            }}
          >
            {viewed ? "Next file" : onNext ? "Mark as viewed, next file" : "Mark as viewed"}
          </Button>
        </div>
      </div>
    </section>
  );
}

/** New lines write themselves in from the left, so people see what a suggestion changed. */
function useWriteIn(box: { current: HTMLElement | null }, rows: Row[]) {
  const seen = useRef(rows);
  useLayoutEffect(() => {
    if (seen.current === rows) return;
    const old = new Set(seen.current.map(({ key }) => key));
    seen.current = rows;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const fresh = rows.filter(({ key }) => !old.has(key)).slice(0, 40);
    fresh.forEach(({ key }, index) => {
      const line = box.current?.querySelector(`[data-line="${CSS.escape(key)}"]`);
      const timing = { delay: index * 45, fill: "backwards", easing: "cubic-bezier(0.16, 1, 0.3, 1)" } as const;
      line?.lastElementChild?.animate([{ clipPath: "inset(0 100% 0 0)" }, { clipPath: "inset(0 0 0 0)" }], { duration: 420, ...timing });
      line?.animate([{ backgroundColor: "var(--green-soft)", offset: 0 }], { duration: 900, ...timing });
    });
  }, [box, rows]);
}

function focusLine(box: HTMLElement | null, key?: string) {
  if (key) box?.querySelector<HTMLElement>(`[data-line="${CSS.escape(key)}"] button`)?.focus({ preventScroll: true });
}

export function Counts({ added, removed }: { added: number; removed: number }) {
  if (added + removed === 0) return null;
  return (
    <span className="flex shrink-0 gap-1.5 text-xs/5 font-medium tabular-nums">
      {added > 0 && (
        <span className="text-green-ink">
          <span aria-hidden="true">+</span>
          {added}
          <span className="sr-only"> lines added</span>
        </span>
      )}
      {removed > 0 && (
        <span className="text-red-ink">
          <span aria-hidden="true">−</span>
          {removed}
          <span className="sr-only"> lines removed</span>
        </span>
      )}
    </span>
  );
}

const Note = ({ children }: { children: ReactNode }) => <p className="px-4 py-3 font-sans text-sm text-muted-foreground">{children}</p>;

/** How many lines the small buttons open. */
const step = 20;

function Gap({ rows, isFirst, isLast, onOpen }: { rows: Row[]; isFirst: boolean; isLast: boolean; onOpen: (rows: Row[]) => void }) {
  const button = "h-8 cursor-pointer rounded-(--radius-button) px-2 -outline-offset-2 outline-ring transition-colors hover:text-foreground focus-visible:outline-2 pointer-coarse:h-11";
  const isLong = rows.length > step * 3;
  return (
    <div className="my-1 flex items-center border-y bg-muted/60 px-2 font-sans text-xs text-muted-foreground first:-mt-1 first:border-t-0 last:-mb-1 last:border-b-0">
      <button type="button" onClick={() => onOpen(rows)} className={cn(button, "flex min-w-0 flex-1 items-center gap-2 text-left @2xl:pl-3")}>
        <svg className="size-3.5 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="m7 15 5 5 5-5M7 9l5-5 5 5" />
        </svg>
        Show {rows.length} unchanged lines
      </button>
      {isLong && !isFirst && (
        <button type="button" onClick={() => onOpen(rows.slice(0, step))} className={button}>
          Next {step}
        </button>
      )}
      {isLong && !isLast && (
        <button type="button" onClick={() => onOpen(rows.slice(-step))} className={button}>
          Last {step}
        </button>
      )}
    </div>
  );
}
