"use client";

import { type Reading, splitText } from "@/components/presets/insight-card-parts";
import { cn } from "@/lib/utils";

export interface Reason {
  id: string;
  reading: Reading;
}

export interface InsightWhyProps {
  title: string;
  reasons: Reason[];
  /** The id of the view that is open. */
  open: string;
  onOpen: (id: string) => void;
}

/** What explains the finding: a sentence each, and a small chart with the proof. */
export function InsightWhy({ title, reasons, open, onOpen }: InsightWhyProps) {
  if (reasons.length === 0) return null;
  return (
    <div>
      <h3 className="text-muted-foreground">{title}</h3>
      <ul className="-mx-3 mt-1">
        {reasons.map(({ id, reading }) => (
          <li key={id}>
            <button
              type="button"
              aria-pressed={id === open}
              onClick={() => onOpen(id)}
              className="grid w-full cursor-pointer grid-cols-[minmax(0,1fr)_5.5rem] items-center gap-x-5 rounded-lg px-3 py-2.5 text-left leading-5 outline-ring transition-colors duration-150 hover:bg-secondary/60 focus-visible:outline-2 aria-pressed:bg-secondary motion-reduce:transition-none"
            >
              <span className="text-pretty">
                {splitText(reading.template).map(({ text, isSlot }, index) =>
                  isSlot ? (
                    <span key={index} className="font-semibold tabular-nums">
                      {reading.slots[text]?.text}
                    </span>
                  ) : (
                    text
                  ),
                )}
                <span className="sr-only">{" Show the chart"}</span>
              </span>
              <SmallBars reading={reading} />
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}

function SmallBars({ reading: { bars, isShown } }: { reading: Reading }) {
  const kept = bars.filter(({ isOut }) => !isOut);
  const highest = Math.max(...kept.map(({ value }) => value)) || 1;
  return (
    <span aria-hidden="true" className="flex h-10 items-end justify-end gap-0.5 border-b">
      {kept.map(({ id, value, isFound }) => (
        <span
          key={id}
          style={{ height: `${(value / highest) * 100}%` }}
          className={cn("min-h-0.5 max-w-4 flex-1 rounded-t-[2px] transition-[height] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none", isFound && isShown ? "bg-chart-1" : "bg-foreground/20")}
        />
      ))}
    </span>
  );
}
