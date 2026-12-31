"use client";

import type { ComponentProps } from "react";
import { getShares, writeShare } from "@/components/presets/chart-math";
import { seriesFill } from "@/components/presets/chart-parts";
import { cn } from "@/lib/utils";

export interface PromptCacheRequest {
  id: string;
  /** Such as "First question". */
  name: string;
  /** What was sent, in the order it was sent, in tokens. */
  parts: { name: string; tokens: number }[];
  /** How many tokens came from the cache. A cache always holds the start of a prompt, so the piece knows which parts these are. */
  cached: number;
  /** How many tokens were put into the cache for next time. */
  stored?: number;
  /** One short line below the bar, such as why the cache was not used. */
  note?: string;
}

const words = {
  saved: (share: string) => `${share} saved`,
  extra: (share: string) => `${share} more so far`,
  instead: (cost: string, full: string) => `${cost} instead of ${full} for all prompts`,
  fromCache: (share: string) => `${share} from the cache`,
  cached: "From the cache",
  read: "Read in full",
  empty: "No requests yet",
};

export interface PromptCacheProps extends Omit<ComponentProps<"div">, "children"> {
  /** Oldest first. */
  requests: PromptCacheRequest[];
  /** What a million tokens cost: read in full, read from the cache, and put into the cache. */
  price: { read: number; cached: number; stored?: number };
  currency?: string;
  locale?: string;
  /** Your own words, such as for another language. */
  names?: Partial<typeof words>;
}

/** Pale forms of the colors of the parts. A little of the full color keeps them visible on a dark card. */
const softs = [
  "bg-[color-mix(in_oklab,var(--chosen)_85%,var(--chart-1))]",
  "bg-[color-mix(in_oklab,var(--orange-soft)_70%,var(--chart-2))]",
  "bg-[color-mix(in_oklab,var(--purple-soft)_70%,var(--chart-3))]",
  "bg-[color-mix(in_oklab,var(--green-soft)_70%,var(--chart-4))]",
  "bg-[color-mix(in_oklab,var(--pink-soft)_70%,var(--chart-5))]",
  "bg-[color-mix(in_oklab,var(--teal-soft)_70%,var(--chart-6))]",
];
const add = (numbers: number[]) => numbers.reduce((sum, number) => sum + number, 0);

export function PromptCache({ requests, price, currency = "USD", locale = "en-US", names, className, ...props }: PromptCacheProps) {
  const text = { ...words, ...names };
  const kinds = [...new Set(requests.flatMap(({ parts }) => parts.map(({ name }) => name)))];
  const rows = requests.map((request) => {
    const size = add(request.parts.map(({ tokens }) => tokens));
    const cached = Math.min(request.cached, size);
    const stored = Math.min(request.stored ?? 0, size - cached);
    const cost = ((size - cached - stored) * price.read + cached * price.cached + stored * (price.stored ?? price.read)) / 1e6;
    return { ...request, size, cached, cost, share: writeShare(getShares([cached, size - cached])[0], cached, locale) };
  });

  const largest = Math.max(...rows.map(({ size }) => size), 1);
  const cost = add(rows.map((row) => row.cost));
  const full = (add(rows.map(({ size }) => size)) * price.read) / 1e6;
  const saved = full ? 1 - cost / full : 0;
  // Small amounts get more decimals, and all of them the same number, so they can be compared.
  const smallest = Math.min(...rows.map((row) => row.cost));
  const digits = smallest < 0.1 ? (smallest < 0.01 ? 4 : 3) : 2;
  const money = new Intl.NumberFormat(locale, { style: "currency", currency, minimumFractionDigits: digits, maximumFractionDigits: digits }).format;
  const total = new Intl.NumberFormat(locale, { style: "currency", currency }).format;
  const write = new Intl.NumberFormat(locale).format;
  const percent = new Intl.NumberFormat(locale, { style: "percent" }).format(Math.abs(saved));

  if (rows.length === 0) {
    return (
      <div data-slot="prompt-cache" className={cn("grid h-40 w-full place-items-center text-sm text-muted-foreground", className)} {...props}>
        {text.empty}
      </div>
    );
  }

  return (
    <div data-slot="prompt-cache" className={cn("@container w-full text-sm", className)} {...props}>
      <p className="text-3xl leading-tight font-semibold tracking-tight tabular-nums">{saved < 0 ? text.extra(percent) : text.saved(percent)}</p>
      <p className="mt-1 text-balance text-muted-foreground tabular-nums">{text.instead(total(cost), total(full))}</p>

      <div aria-hidden="true" className="mt-5 grid grid-cols-2 items-center gap-x-5 gap-y-1.5 text-xs text-muted-foreground @md:flex @md:flex-wrap">
        {kinds.map((kind, index) => (
          <span key={kind} className="flex items-center gap-1.5">
            <span className={cn("size-2.5 rounded-[3px]", seriesFill(index))} />
            {kind}
          </span>
        ))}
        <span className="col-span-2 flex items-center gap-1.5 @md:ms-auto">
          <span className="flex gap-px">
            {softs.slice(0, 3).map((soft) => (
              <span key={soft} className={cn("h-2.5 w-1.5 first:rounded-s-[3px] last:rounded-e-[3px]", soft)} />
            ))}
          </span>
          {text.cached}
        </span>
      </div>

      <ol className="mt-4 flex flex-col gap-4">
        {rows.map(({ id, name, parts, size, cached, share, note, ...row }) => {
          // How many tokens of the cache are left for the parts that follow.
          let left = cached;
          return (
            <li key={id} className="transition-opacity duration-300 motion-reduce:transition-none starting:opacity-0">
              <p className="flex items-baseline gap-x-3 @max-md:flex-wrap">
                <span className="min-w-0 truncate font-medium @max-md:flex-1">{name}</span>
                <span className="shrink-0 text-muted-foreground tabular-nums @max-md:order-last @max-md:w-full">{text.fromCache(share)}</span>
                <span className="ms-auto shrink-0 font-medium tabular-nums">{money(row.cost)}</span>
              </p>
              <div aria-hidden="true" className="mt-1.5 flex h-5 origin-left gap-0.5 overflow-hidden rounded-md transition-[clip-path] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none starting:[clip-path:inset(0_100%_0_0)] [clip-path:inset(0)]" style={{ width: `${(size / largest) * 100}%` }}>
                {parts.map((part, index) => {
                  const known = Math.min(part.tokens, left);
                  left -= known;
                  const color = kinds.indexOf(part.name);
                  return (
                    // Also the shortest question can be seen.
                    <span key={index} className={cn("flex min-w-2.5 basis-0 overflow-hidden", part.tokens <= 0 && "hidden")} style={{ flexGrow: part.tokens }}>
                      <span className={softs[color % softs.length]} style={{ width: `${(known / part.tokens) * 100}%` }} />
                      <span className={cn("flex-1", seriesFill(color))} />
                    </span>
                  );
                })}
              </div>
              <p className="sr-only">
                {parts.map((part) => `${part.name} ${write(part.tokens)}`).join(", ")}. {text.cached}: {write(cached)}. {text.read}: {write(size - cached)}.
              </p>
              {note && <p className="mt-1.5 text-pretty text-muted-foreground">{note}</p>}
            </li>
          );
        })}
      </ol>
    </div>
  );
}
