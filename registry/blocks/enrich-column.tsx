"use client";

import { type ReactNode, useEffect, useId, useRef, useState } from "react";
import { Button } from "@/components/presets/button";
import { Popover, PopoverContent, PopoverTitle, PopoverTrigger } from "@/components/presets/popover";
import { TextShimmer } from "@/components/presets/text-shimmer";
import { Textarea } from "@/components/presets/textarea";
import { cn } from "@/lib/utils";

export interface EnrichRow {
  id: string;
  /** What the row is about. It also names the buttons of the row. */
  name: string;
  /** One value for each of the plain columns, in the same order. */
  cells: ReactNode[];
  /** A small picture or logo before the name. */
  icon?: ReactNode;
}

export interface EnrichValue {
  text: string;
  /** Why it says so, in one short sentence. */
  reason?: string;
  /** Where it comes from. */
  source?: { label: string; href: string };
  /** The AI is not sure. People should look at it. */
  isUnsure?: boolean;
}

export interface EnrichColumnProps {
  /** Names the table for screen readers. */
  label: string;
  rows: EnrichRow[];
  /** The name of the first column, then of the plain ones. */
  columns: string[];
  /** The column that the AI fills in. */
  title: string;
  /** What the AI should find out for each row. People can change it. */
  defaultPrompt: string;
  /** Finds the value for one row. Throw an error with words that help when it fails. */
  onFill: (request: { row: EnrichRow; prompt: string; signal: AbortSignal }) => Promise<EnrichValue>;
  /** Values from before, by the id of the row. */
  defaultValues?: Record<string, EnrichValue>;
  /** Called when people said a value they looked at is right. */
  onConfirm?: (row: EnrichRow, value: EnrichValue) => void;
  /** How many rows it works on at the same time. */
  atOnce?: number;
  className?: string;
}

type Cell = { state: "waiting" } | { state: "working" } | { state: "done"; value: EnrichValue } | { state: "failed"; problem: string };

const sparkle = "M12 3.5 13.8 9a2 2 0 0 0 1.2 1.2l5.5 1.8-5.5 1.8a2 2 0 0 0-1.2 1.2L12 20.5 10.2 15A2 2 0 0 0 9 13.8L3.5 12 9 10.2A2 2 0 0 0 10.2 9z";

/** A table with one column that an AI fills in, row by row. People write what it should find, and check what it is not sure about. */
export function EnrichColumn({ label, rows, columns, title, defaultPrompt, onFill, defaultValues = {}, onConfirm, atOnce = 3, className }: EnrichColumnProps) {
  const id = useId();
  const [prompt, setPrompt] = useState(defaultPrompt);
  const [draft, setDraft] = useState(defaultPrompt);
  const [isOpen, setOpen] = useState(false);
  const [cells, setCells] = useState<Record<string, Cell>>(() => Object.fromEntries(Object.entries(defaultValues).map(([row, value]) => [row, { state: "done", value }])));
  const running = useRef<AbortController>(undefined);
  useEffect(() => () => running.current?.abort(), []);

  const list = rows.map(({ id: row }) => cells[row]);
  const count = (...states: Cell["state"][]) => list.filter((cell) => cell && states.includes(cell.state)).length;
  const open = count("waiting", "working");
  const over = count("done", "failed");
  const failed = count("failed");
  const unsure = list.filter((cell) => cell?.state === "done" && cell.value.isUnsure).length;
  const isBusy = open > 0;
  const total = over + open;

  async function fill(chosen: EnrichRow[], text: string) {
    const stopper = running.current && !running.current.signal.aborted && isBusy ? running.current : new AbortController();
    running.current = stopper;
    const change = (row: EnrichRow, cell: Cell) => !stopper.signal.aborted && setCells((all) => ({ ...all, [row.id]: cell }));
    for (const row of chosen) change(row, { state: "waiting" });
    const queue = [...chosen];
    const work = async () => {
      for (let row = queue.shift(); row && !stopper.signal.aborted; row = queue.shift()) {
        change(row, { state: "working" });
        try {
          change(row, { state: "done", value: await onFill({ row, prompt: text, signal: stopper.signal }) });
        } catch (error) {
          change(row, { state: "failed", problem: (error instanceof Error && error.message) || "Nothing found" });
        }
      }
    };
    await Promise.all(Array.from({ length: atOnce }, work));
  }

  function stop() {
    running.current?.abort();
    setCells((all) => Object.fromEntries(Object.entries(all).filter(([, { state }]) => state === "done" || state === "failed")));
  }

  function run(text: string) {
    running.current?.abort();
    running.current = undefined;
    setPrompt(text);
    setOpen(false);
    setCells({});
    void fill(rows, text);
  }

  const missing = rows.filter(({ id: row }) => !cells[row]);
  const broken = rows.filter(({ id: row }) => cells[row]?.state === "failed");

  return (
    <section data-slot="enrich-column" aria-label={label} className={cn("@container w-full overflow-hidden rounded-xl bg-card text-sm text-card-foreground shadow-(--shadow-box)", className)}>
      <div className="flex min-h-12 flex-wrap items-center justify-between gap-x-4 gap-y-2 border-b px-4 py-2.5">
        <p className="min-w-0 text-muted-foreground">
          {isBusy ? (
            <span className="tabular-nums">
              <span className="font-medium text-foreground">{over}</span> of {total} filled in
            </span>
          ) : total === 0 ? (
            `${rows.length} rows`
          ) : failed + unsure === 0 ? (
            "All filled in"
          ) : (
            [unsure > 0 && `${unsure} to check`, failed > 0 && `${failed} not found`].filter(Boolean).join(", ")
          )}
        </p>
        {isBusy ? (
          <Button size="sm" variant="secondary" onClick={stop}>
            Stop
          </Button>
        ) : missing.length > 0 ? (
          <Button size="sm" onClick={() => fill(missing, prompt)}>
            {missing.length === rows.length ? `Fill in ${rows.length} rows` : missing.length === 1 ? "Fill in the last one" : `Fill in the other ${missing.length}`}
          </Button>
        ) : broken.length > 0 ? (
          <Button size="sm" variant="secondary" onClick={() => fill(broken, prompt)}>
            Try {broken.length === 1 ? "it" : `${broken.length}`} again
          </Button>
        ) : null}
      </div>

      {/* The table scrolls sideways on its own when there is no room, so the page does not. */}
      <div className="relative overflow-x-auto outline-ring focus-visible:outline-2 focus-visible:-outline-offset-2" tabIndex={0} role="group" aria-label={`${label}, scrolls sideways`}>
        <table className="w-full border-collapse @2xl:min-w-2xl text-left">
          <thead>
            <tr className="border-b text-xs text-muted-foreground">
              {/* On a phone only the name and the column of the AI show. */}
              {columns.map((name, index) => (
                <th key={name} scope="col" className={cn("h-9 px-4 font-medium whitespace-nowrap", index > 0 && "@max-2xl:hidden")}>
                  {name}
                </th>
              ))}
              <th scope="col" className="h-9 w-3/5 border-s bg-muted px-1.5 @2xl:w-2/5 font-medium">
                <Popover
                  open={isOpen}
                  onOpenChange={(next) => {
                    setOpen(next);
                    if (next) setDraft(prompt);
                  }}
                >
                  <PopoverTrigger className="flex h-7 cursor-pointer items-center gap-1.5 rounded-md px-2.5 text-foreground outline-ring transition-colors hover:bg-accent focus-visible:outline-2">
                    <svg viewBox="0 0 24 24" className="size-3.5" fill="currentColor" aria-hidden="true">
                      <path d={sparkle} />
                    </svg>
                    {title}
                    <span className="sr-only">, change what the AI looks for</span>
                    <svg viewBox="0 0 24 24" className="size-3.5 text-muted-foreground" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="m6 9 6 6 6-6" />
                    </svg>
                  </PopoverTrigger>
                  <PopoverContent align="start" className="w-80">
                    <PopoverTitle>What should the AI find?</PopoverTitle>
                    <Textarea id={`${id}-prompt`} aria-label="What the AI should find for each row" value={draft} onChange={(event) => setDraft(event.target.value)} rows={4} className="mt-3" />
                    <div className="mt-3 flex justify-end gap-2">
                      <Button size="sm" variant="ghost" onClick={() => setOpen(false)}>
                        Cancel
                      </Button>
                      <Button size="sm" disabled={!draft.trim()} onClick={() => run(draft.trim())}>
                        Fill in all {rows.length}
                      </Button>
                    </div>
                  </PopoverContent>
                </Popover>
              </th>
            </tr>
          </thead>
          <tbody className="divide-y">
            {rows.map((row) => (
              <tr key={row.id} className="align-top">
                <th scope="row" className="px-4 py-3 font-medium whitespace-nowrap">
                  <span className="flex items-center gap-2.5">
                    {row.icon}
                    {row.name}
                  </span>
                </th>
                {row.cells.map((cell, index) => (
                  <td key={columns[index + 1]} className="px-4 py-3 whitespace-nowrap text-muted-foreground @max-2xl:hidden">
                    {cell}
                  </td>
                ))}
                <td className="border-s bg-muted/50 px-4 py-3">
                  <Value
                    row={row}
                    cell={cells[row.id]}
                    onRetry={() => fill([row], prompt)}
                    onConfirm={(value) => {
                      const sure = { ...value, isUnsure: false };
                      setCells((all) => ({ ...all, [row.id]: { state: "done", value: sure } }));
                      onConfirm?.(row, sure);
                    }}
                  />
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <span role="status" className="sr-only">
        {!isBusy && total > 0 ? `${over - failed} filled in, ${unsure} to check, ${failed} not found` : ""}
      </span>
    </section>
  );
}

function Value({ row, cell, onRetry, onConfirm }: { row: EnrichRow; cell?: Cell; onRetry: () => void; onConfirm: (value: EnrichValue) => void }) {
  if (!cell)
    return (
      <span className="text-muted-foreground">
        <span aria-hidden="true">-</span>
        <span className="sr-only">Empty</span>
      </span>
    );
  if (cell.state === "waiting") return <span className="text-muted-foreground opacity-60">Waiting</span>;
  if (cell.state === "working") return <TextShimmer>Looking it up</TextShimmer>;
  if (cell.state === "failed")
    return (
      <div className="flex items-start justify-between gap-x-3 gap-y-2 @max-2xl:flex-col">
        <p className="text-pretty text-destructive">{cell.problem}</p>
        <SmallButton onClick={onRetry} label={`Try again: ${row.name}`}>
          Try again
        </SmallButton>
      </div>
    );
  const { text, reason, source, isUnsure } = cell.value;
  return (
    <div className="flex items-start justify-between gap-x-3 gap-y-2 @max-2xl:flex-col transition-[opacity,translate] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none starting:translate-y-1 starting:opacity-0">
      <div className="min-w-0">
        <p className="font-medium text-pretty">{text}</p>
        {(reason || source) && (
          <p className="mt-0.5 text-xs/5 text-pretty text-muted-foreground">
            {reason}{" "}
            {source && (
              <a href={source.href} className="rounded-sm underline decoration-foreground/30 underline-offset-3 outline-ring hover:decoration-current focus-visible:outline-2">
                {source.label}
              </a>
            )}
          </p>
        )}
      </div>
      {isUnsure && (
        <SmallButton onClick={() => onConfirm(cell.value)} label={`This is right: ${row.name}`} className="bg-yellow-soft text-yellow-ink hover:bg-[color-mix(in_oklab,var(--yellow-soft)_88%,var(--yellow-ink))]">
          Is this right?
        </SmallButton>
      )}
    </div>
  );
}

function SmallButton({ label, onClick, className, children }: { label: string; onClick: () => void; className?: string; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-label={label}
      onClick={onClick}
      className={cn("relative h-6 shrink-0 cursor-pointer rounded-md bg-secondary px-2 text-xs font-medium whitespace-nowrap text-secondary-foreground outline-ring transition-colors after:absolute after:-inset-2 hover:bg-[color-mix(in_oklab,var(--secondary)_88%,var(--foreground))] focus-visible:outline-2 focus-visible:outline-offset-1", className)}
    >
      {children}
    </button>
  );
}
