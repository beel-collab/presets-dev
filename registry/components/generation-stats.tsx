"use client";

import { type ComponentProps, useId, useState } from "react";
import { useNow } from "@/components/presets/agent-state";
import { cn } from "@/lib/utils";

export interface GenerationStatsProps extends Omit<ComponentProps<"div">, "children"> {
  /** When the question was sent, in milliseconds, as Date.now() gives it. */
  startedAt: number;
  /** When it started to think, for models that do. */
  thinkingAt?: number;
  /** When the first word of the answer came. */
  firstAt?: number;
  /** When the last word came. Without it, the answer is still on its way. */
  endedAt?: number;
  /** Tokens the model read: the question and everything it got with it. */
  read?: number;
  /** How many of those it knew from last time, which costs less. */
  cached?: number;
  /** Tokens the model wrote, with the ones it thought. */
  written?: number;
  /** What the answer cost. */
  cost?: number;
  currency?: string;
  /** The name of the model. */
  model?: string;
  defaultOpen?: boolean;
  locale?: string;
}

/** One quiet line under an answer: how long it took, how fast it was and what it cost. It opens. */
export function GenerationStats({
  startedAt,
  thinkingAt,
  firstAt,
  endedAt,
  read,
  cached,
  written,
  cost,
  currency = "USD",
  model,
  defaultOpen = false,
  locale = "en-US",
  className,
  ...props
}: GenerationStatsProps) {
  const id = useId();
  const [open, setOpen] = useState(defaultOpen);
  const live = endedAt === undefined;
  const now = Math.max(useNow(live, 200, startedAt) ?? startedAt, startedAt);
  const end = endedAt ?? now;

  const time = (from: number, to: number) => {
    const seconds = Math.max(to - from, 0) / 1000;
    const isLong = seconds >= 60;
    const parts = isLong ? [Math.floor(Math.round(seconds) / 60), Math.round(seconds) % 60] : [seconds];
    return parts
      .map((value, index) => {
        const digits = isLong || seconds >= 10 ? 0 : 1;
        return new Intl.NumberFormat(locale, { style: "unit", unit: isLong && index === 0 ? "minute" : "second", minimumFractionDigits: digits, maximumFractionDigits: digits }).format(value);
      })
      .join(" ");
  };
  const count = new Intl.NumberFormat(locale).format;
  // An answer often costs less than a cent. Two digits that are not zero say how much.
  const money = (value: number) => new Intl.NumberFormat(locale, { style: "currency", currency, ...(value > 0 && value < 0.1 && { maximumSignificantDigits: 2 }) }).format(value);
  // The tokens it thought are in the number too, so their time has to count.
  const wroteFrom = thinkingAt ?? firstAt;
  const writing = wroteFrom === undefined ? 0 : end - wroteFrom;
  // In the first moment the speed jumps up and down, so it waits a little.
  const speed = written && writing >= (live ? 600 : 1) ? count(Math.round((written * 1000) / writing)) : undefined;

  const phases = [
    { name: "Waiting", from: startedAt, to: thinkingAt ?? firstAt ?? end, color: "bg-input" },
    ...(thinkingAt === undefined ? [] : [{ name: "Thinking", from: thinkingAt, to: firstAt ?? end, color: "bg-chart-3" }]),
    ...(firstAt === undefined ? [] : [{ name: "Writing", from: firstAt, to: end, color: "bg-chart-1" }]),
  ];
  const line = [
    { text: live ? `${phases.at(-1)!.name} ${time(startedAt, end)}` : time(startedAt, end), always: true },
    { text: speed && `${speed} tokens/s` },
    { text: written !== undefined && `${count(written)} tokens` },
    { text: cost !== undefined && money(cost), always: true },
  ].filter(({ text }) => text);
  const facts = [
    ["Speed", speed && `${speed} tokens a second`],
    ["Read", read !== undefined && `${count(read)} tokens${cached ? `, ${count(cached)} reused` : ""}`],
    ["Wrote", written !== undefined && `${count(written)} tokens`],
    ["Cost", cost !== undefined && money(cost)],
    ["Model", model],
  ].filter(([, value]) => value);

  return (
    <div data-slot="generation-stats" data-state={live ? "working" : "done"} className={cn("@container w-full min-w-0 text-xs", className)} {...props}>
      <button
        type="button"
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen(!open)}
        className="-ms-2 flex min-h-7 max-w-full cursor-pointer items-center gap-1.5 rounded-(--radius-button) px-2 text-muted-foreground tabular-nums outline-ring transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-2 aria-expanded:text-foreground motion-reduce:transition-none"
      >
        <span className="sr-only">About this answer: </span>
        {line.map(({ text, always }, index) => (
          <span key={index} className={cn("whitespace-nowrap", !always && "@max-sm:hidden")}>
            {index > 0 && (
              <span aria-hidden="true" className="me-1.5">
                ·
              </span>
            )}
            {text}
          </span>
        ))}
        <svg viewBox="0 0 24 24" className={cn("size-3.5 shrink-0 transition-[rotate] duration-200 motion-reduce:transition-none", open && "rotate-180")} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="m6 9 6 6 6-6" />
        </svg>
      </button>

      <div
        id={id}
        inert={!open}
        className={cn(
          "grid transition-[grid-template-rows,opacity] duration-250 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none",
          open ? "grid-rows-[1fr]" : "grid-rows-[0fr] opacity-0",
        )}
      >
        <div className="min-h-0 overflow-hidden">
          <div className="mt-1.5 max-w-md rounded-xl border bg-card p-4 text-card-foreground tabular-nums">
            {/* The whole width is the time from the question to the last word. */}
            <div aria-hidden="true" className="flex h-2.5 gap-0.5 overflow-hidden rounded-full">
              {phases.map(({ name, from, to, color }) => (
                <span key={name} className={cn("min-w-1 rounded-[2px]", color)} style={{ flexGrow: Math.max(to - from, 1), flexBasis: 0 }} />
              ))}
            </div>
            <ul className="mt-2.5 flex flex-wrap gap-x-5 gap-y-1">
              {phases.map(({ name, from, to, color }) => (
                <li key={name} className="flex items-center gap-1.5">
                  <span aria-hidden="true" className={cn("size-2 rounded-full", color)} />
                  <span className="text-muted-foreground">{name}</span>
                  <span className="font-medium">{time(from, to)}</span>
                </li>
              ))}
            </ul>
            {facts.length > 0 && (
              <dl className="mt-3.5 grid grid-cols-[auto_minmax(0,1fr)] gap-x-5 gap-y-1.5 border-t pt-3.5">
                {facts.map(([name, value]) => (
                  <div key={name as string} className="contents">
                    <dt className="text-muted-foreground">{name}</dt>
                    <dd className="text-end font-medium wrap-anywhere">{value}</dd>
                  </div>
                ))}
              </dl>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
