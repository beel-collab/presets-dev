"use client";

import { type KeyboardEvent, useRef, useState } from "react";
import { Button } from "@/components/presets/button";
import type { ImportField, ImportRow } from "@/components/presets/import-wizard-fields";
import { Input } from "@/components/presets/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/presets/select";
import { cn } from "@/lib/utils";

const pageSize = 20;
type Problems = Map<number, Record<string, string>>;

interface ImportFixProps {
  fields: ImportField[];
  /** All rows as they are now. */
  rows: ImportRow[];
  /** The same rows as they were in the file. */
  original: ImportRow[];
  problems: Problems;
  /** What people typed, by row number and field. */
  edits: Record<string, string>;
  leftOut: ReadonlySet<number>;
  onEdit: (changes: Record<string, string>) => void;
  onLeaveOut: (number: number, isOut: boolean) => void;
  /** Goes on to the button of the step, when nothing is left to fix. */
  onFinished: () => void;
}

/** Only the rows with a mistake, and in them only the cells that are wrong. */
export function ImportFix({ fields, rows, original, problems, edits, leftOut, onEdit, onLeaveOut, onFinished }: ImportFixProps) {
  // A row stays in its place after it is fixed, so nothing moves under the pointer.
  const [first] = useState(problems);
  const [shown, setShown] = useState(pageSize);
  const list = useRef<HTMLUListElement>(null);
  const old = new Map(original.map((row) => [row.number, row.values]));
  const listed = rows.filter(({ number }) => first.has(number) || problems.has(number));

  function goToNext(from: HTMLElement) {
    // The new value has to be checked before the next mistake is known.
    requestAnimationFrame(() => {
      const wrong = [...(list.current?.querySelectorAll<HTMLElement>("[data-wrong=true]") ?? [])];
      const next = wrong.find((one) => from.compareDocumentPosition(one) & Node.DOCUMENT_POSITION_FOLLOWING) ?? wrong.find((one) => one !== from);
      if (!next) return onFinished();
      next.focus();
      next.scrollIntoView({ block: "nearest" });
    });
  }

  return (
    <>
      <ul ref={list} className="divide-y">
        {listed.slice(0, shown).map(({ number, values }) => {
          const isOut = leftOut.has(number);
          const wrong = problems.get(number) ?? {};
          const cells = fields.filter(({ id }) => id in wrong || id in (first.get(number) ?? {}));
          /** The first thing that is right says which row it is. */
          const title = fields.map(({ id }) => !cells.some((cell) => cell.id === id) && values[id]).find(Boolean);
          return (
            <li key={number} className="grid grid-cols-[minmax(0,1fr)_auto] items-start gap-x-4 gap-y-2 py-3 text-sm @2xl:grid-cols-[13rem_minmax(0,1fr)_auto]">
              <div className={cn("min-w-0 pt-1.5 transition-opacity", isOut && "opacity-50")}>
                <p className={cn("truncate font-medium", isOut && "line-through")}>{title || "No name"}</p>
                <p className="text-xs leading-5 text-muted-foreground tabular-nums">Row {number}</p>
              </div>
              <Button
                variant="ghost"
                size="sm"
                aria-label={`${isOut ? "Take back" : "Leave out"} row ${number}`}
                onClick={() => onLeaveOut(number, !isOut)}
                className="text-muted-foreground @2xl:order-last @2xl:col-start-3"
              >
                {isOut ? "Take back" : "Leave out"}
              </Button>
              {!isOut && (
                <div className="grid gap-3 @max-2xl:col-span-2">
                  {cells.map(({ id, label, options }) => {
                    const before = old.get(number)?.[id] ?? "";
                    const value = values[id];
                    const key = `${number} ${id}`;
                    // The same mistake in other rows can be fixed with one press.
                    const same = !wrong[id] && before && before !== value ? listed.filter((row) => row.values[id] === before && problems.get(row.number)?.[id] && !leftOut.has(row.number)) : [];
                    const control = { "aria-label": `${label} in row ${number}`, "aria-invalid": Boolean(wrong[id]) || undefined, "aria-describedby": `import-${number}-${id}`, "data-wrong": Boolean(wrong[id]) };
                    return (
                      <div key={id} className="grid items-center gap-x-4 gap-y-1.5 @lg:grid-cols-[minmax(0,15rem)_minmax(0,1fr)]">
                        {options ? (
                          <Select value={options.includes(value) ? value : null} onValueChange={(next) => next && onEdit({ [key]: next })}>
                            <SelectTrigger {...control}>
                              <SelectValue placeholder={value || "Choose"} />
                            </SelectTrigger>
                            <SelectContent>
                              {options.map((option) => (
                                <SelectItem key={option} value={option}>
                                  {option}
                                </SelectItem>
                              ))}
                            </SelectContent>
                          </Select>
                        ) : (
                          <Input
                            {...control}
                            value={edits[key] ?? value}
                            placeholder={label}
                            autoComplete="off"
                            spellCheck={false}
                            onValueChange={(next) => onEdit({ [key]: next })}
                            onKeyDown={(event: KeyboardEvent<HTMLInputElement>) => {
                              if (event.key !== "Enter" || event.nativeEvent.isComposing) return;
                              event.preventDefault();
                              goToNext(event.currentTarget);
                            }}
                          />
                        )}
                        <div id={`import-${number}-${id}`} className="min-w-0 text-xs leading-5">
                          {wrong[id] ? (
                            <span className="text-destructive">{wrong[id]}</span>
                          ) : same.length > 0 ? (
                            <button
                              type="button"
                              onClick={(event) => {
                                onEdit(Object.fromEntries(same.map((row) => [`${row.number} ${id}`, value])));
                                goToNext(event.currentTarget);
                              }}
                              className="relative cursor-pointer rounded-sm text-left underline decoration-foreground/30 underline-offset-4 outline-ring after:absolute after:-inset-1.5 hover:decoration-foreground focus-visible:outline-2 focus-visible:outline-offset-2"
                            >
                              Change “{before}” in {same.length === 1 ? "one other row" : `${same.length} other rows`} too
                            </button>
                          ) : (
                            <span className="flex items-center gap-1.5 text-green-ink">
                              <Check /> Fixed
                            </span>
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </li>
          );
        })}
      </ul>
      {listed.length > shown && (
        <Button variant="ghost" className="mt-3 w-full text-muted-foreground" onClick={() => setShown(shown + pageSize)}>
          Show {Math.min(pageSize, listed.length - shown)} more
        </Button>
      )}
    </>
  );
}

export function Check({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={cn("size-3.5 shrink-0 text-green-ink", className)} fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="m5 12.5 4.5 4.5L19 7.5" pathLength={1} strokeDasharray="1 2" className="transition-[stroke-dashoffset] duration-300 motion-reduce:transition-none starting:[stroke-dashoffset:1]" />
    </svg>
  );
}
