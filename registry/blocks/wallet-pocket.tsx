"use client";

import { Radio } from "@base-ui/react/radio";
import { RadioGroup } from "@base-ui/react/radio-group";
import type { ReactNode } from "react";
import { AnimatedCounter } from "@/components/presets/animated-counter";
import type { PayMethod } from "@/components/presets/wallet-sums";
import { cn } from "@/lib/utils";

const tints = ["bg-blue-soft text-blue-ink", "bg-orange-soft text-orange-ink", "bg-teal-soft text-teal-ink", "bg-pink-soft text-pink-ink", "bg-yellow-soft text-yellow-ink"];

// The half circle at the top of the pocket, where the thumb goes.
const css = `
[data-slot="wallet-pocket"] { mask: radial-gradient(circle 26px at 50% 0, #0000 97%, #000); }
`;

export interface WalletPocketProps {
  methods: PayMethod[];
  value?: string;
  onValueChange: (id: string) => void;
  /** Some cannot be used for what people do right now. */
  isUsable: (method: PayMethod) => boolean;
  locked: boolean;
  /** What people can use now, in dollars and not in cents. */
  balance: number;
  addHref: string;
  currency: string;
  locale: string;
  children: ReactNode;
}

/** A wallet with cards in it. Each one shows the same strip. */
export function WalletPocket({ methods, value, onValueChange, isUsable, locked, balance, addHref, currency, locale, children }: WalletPocketProps) {
  return (
    <div>
      <style href="wallet" precedence="default">
        {css}
      </style>
      <a
        href={addHref}
        className="mx-3 flex h-28 items-start justify-between rounded-2xl border-2 border-dashed border-input px-4 pt-3 @3xl:h-30 @3xl:pt-4 font-medium text-muted-foreground outline-ring transition-colors hover:border-muted-foreground hover:text-foreground focus-visible:outline-2 focus-visible:outline-offset-2"
      >
        Add a card or an account
        <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
          <path d="M12 5v14M5 12h14" />
        </svg>
      </a>
      <RadioGroup aria-label="Cards and accounts" value={value ?? null} onValueChange={(next) => onValueChange(String(next))} disabled={locked}>
        {methods.map((method, index) => (
          <Radio.Root
            key={method.id}
            value={method.id}
            disabled={!isUsable(method)}
            aria-label={`${method.name}, ending in ${method.last4}`}
            className={cn(
              "group relative mx-3 -mt-16 flex h-28 cursor-pointer items-start gap-3 rounded-2xl px-4 pt-3 @3xl:h-30 @3xl:pt-4 shadow-[0_-1px_0_var(--card),0_-4px_12px_-6px_rgb(0_0_0/0.25)] transition-[translate] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] select-none motion-reduce:transition-none",
              "-outline-offset-4 outline-current hover:not-data-disabled:-translate-y-1 focus-visible:outline-2 data-disabled:cursor-not-allowed",
              tints[index % tints.length],
            )}
          >
            <svg viewBox="0 0 24 24" className="mt-0.5 size-5 shrink-0" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d={method.kind === "card" ? "M3 8a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2zM3 10.5h18M7 15h3" : "M4 10h16M12 4 4 8.5V10h16V8.5zM6 10v7M10 10v7M14 10v7M18 10v7M4 20h16M4 17h16"} />
            </svg>
            <span className="min-w-0 flex-1 truncate leading-6 font-semibold">{method.name}</span>
            <span className="leading-6 tabular-nums">{isUsable(method) ? `•••• ${method.last4}` : "Not for this"}</span>
            <span className="mt-0.5 grid size-5 place-items-center rounded-full border-2 border-current">
              <Radio.Indicator className="size-2.5 rounded-full bg-current" />
            </span>
          </Radio.Root>
        ))}
      </RadioGroup>
      <div data-slot="wallet-pocket" className="relative -mt-16 rounded-2xl bg-foreground p-2 text-background">
        <div className="rounded-lg border border-t-0 border-dashed border-background/30 px-4 pt-7 pb-4 @3xl:px-5 @3xl:pt-9 @3xl:pb-6">
          <p>You can use</p>
          <AnimatedCounter value={balance} format={{ style: "currency", currency }} locale={locale} className="text-4xl leading-12 @3xl:text-5xl @3xl:leading-16 font-semibold tracking-tight" />
          <div className="mt-1 min-h-10 text-pretty tabular-nums">{children}</div>
        </div>
      </div>
    </div>
  );
}
