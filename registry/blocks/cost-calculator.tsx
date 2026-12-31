"use client";

import { RadioGroup } from "@base-ui/react/radio-group";
import { type ReactNode, useId, useState } from "react";
import { Alert } from "@/components/presets/alert";
import { AnimatedCounter } from "@/components/presets/animated-counter";
import { Button } from "@/components/presets/button";
import { Card } from "@/components/presets/card";
import { type Cost, type CostModel, type CostUse, getMonthlyCost, roundTo } from "@/components/presets/cost-calculator-sums";
import { Radio } from "@/components/presets/radio-group";
import { ScrubInput } from "@/components/presets/scrub-input";
import { Skeleton } from "@/components/presets/skeleton";
import { Switch } from "@/components/presets/switch";
import { cn } from "@/lib/utils";

export type { CostModel, CostUse } from "@/components/presets/cost-calculator-sums";

export interface CostCalculatorProps {
  /** The models with their prices, the cheapest first. Leave it out while you load the prices. */
  models?: CostModel[];
  /** The prices did not load. */
  failed?: boolean;
  /** Loads the prices again. Without it, there is no button for that. */
  onRetry?: () => void;
  /** The use it starts with. */
  defaultUse: CostUse;
  /** The id of the model it starts with. By default the first one. */
  defaultModel?: string;
  /** Called on every change, with the cost of the chosen model in a month. */
  onChange?: (choice: { model: string; use: CostUse; reuse: boolean; cost: number }) => void;
  title?: string;
  /** Days in a month on which people use it. */
  days?: number;
  /** How many tokens a word has. About 1.35 in English, and more in most other languages. */
  tokensPerWord?: number;
  currency?: string;
  locale?: string;
  className?: string;
  /** One line or a button at the end, such as where the prices are from. */
  children?: ReactNode;
}

const parts: { id: keyof Omit<Cost, "total">; name: string; most: string; color: string }[] = [
  { id: "reads", name: "What it reads each time", most: "Most of it is what the AI reads again each time.", color: "bg-chart-2" },
  { id: "question", name: "Messages from people", most: "Most of it is what people write.", color: "bg-chart-1" },
  { id: "answer", name: "Answers", most: "Most of it is the answers.", color: "bg-chart-3" },
];

/** What a feature with AI costs each month. People fill in one sentence, and see every model next to each other. */
export function CostCalculator({
  models,
  failed = false,
  onRetry,
  defaultUse,
  defaultModel,
  onChange,
  title = "What will it cost?",
  days = 30,
  tokensPerWord = 1.35,
  currency = "USD",
  locale = "en-US",
  className,
  children,
}: CostCalculatorProps) {
  const id = useId();
  const [use, setUse] = useState(defaultUse);
  const [chosen, setChosen] = useState(defaultModel);
  const [reuse, setReuse] = useState(false);
  const model = failed ? undefined : (models?.find((one) => one.id === chosen) ?? models?.[0]);

  const costOf = (one: CostModel, withReuse = reuse, how = use) => getMonthlyCost(one, how, withReuse, days, tokensPerWord);
  const cost = model ? costOf(model) : { reads: 0, question: 0, answer: 0, total: 0 };
  const all = (models ?? []).map((one) => costOf(one).total);
  const most = Math.max(...all) || 1;
  // Without cents, the three parts still add up to the total people see.
  const whole = roundTo(cost.total, parts.map(({ id }) => cost[id]));
  const saved = model ? costOf(model, false).total - costOf(model, true).total : 0;
  const largest = parts.find(({ id }) => cost[id] > cost.total / 2);

  // Large amounts need no cents, and amounts below a cent need more than two digits.
  const formatOf = (value: number): Intl.NumberFormatOptions => ({
    style: "currency",
    currency,
    ...(value >= 100 || value === 0 ? { maximumFractionDigits: 0 } : value < 0.1 && { minimumSignificantDigits: 1, maximumSignificantDigits: 2 }),
  });
  const money = (value: number) => new Intl.NumberFormat(locale, formatOf(value)).format(value);
  // Amounts of a month stand next to each other, so they all have cents or none has.
  const monthly = (value: number) => (most >= 100 && value >= 1 ? { style: "currency", currency, maximumFractionDigits: 0 } as const : formatOf(value));
  const moneyInMonth = (value: number) => new Intl.NumberFormat(locale, monthly(value)).format(value);

  function change(next: { use?: CostUse; model?: string; reuse?: boolean }) {
    const now = { use, model: model?.id, reuse, ...next };
    setUse(now.use);
    setChosen(now.model);
    setReuse(now.reuse);
    const priced = models?.find((one) => one.id === now.model);
    // Without prices there is nothing to tell yet.
    if (priced) onChange?.({ ...now, model: priced.id, cost: costOf(priced, now.reuse, now.use).total });
  }
  const field = (key: keyof CostUse, label: string, step: number) => (
    <ScrubInput
      aria-label={label}
      label={
        // Shows when people point at the number, so the sentence stays calm.
        <svg viewBox="0 0 24 24" className="opacity-0 transition-opacity group-hover/number:opacity-100 motion-reduce:transition-none" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
          <path d="M3 12h18M7 8l-4 4 4 4M17 8l4 4-4 4" />
        </svg>
      }
      value={use[key]}
      onValueChange={(value) => change({ use: { ...use, [key]: value ?? 0 } })}
      min={0}
      max={10_000_000}
      step={step}
      decimals={key === "messages" ? 1 : 0}
      // The box is as wide as its number, so the sentence reads on.
      style={{ width: `calc(${Math.max(String(use[key]).length, 2)}ch + 3.5rem)` }}
      className="group/number mx-1 inline-block align-middle font-semibold [&_input]:pl-2 [&_input]:text-center [&_input]:text-lg @lg:[&_input]:text-xl [&>div>span:first-child]:absolute [&>div>span:first-child]:left-0 [&>div>span:first-child]:px-1.5"
    />
  );

  return (
    <Card data-slot="cost-calculator" role="group" aria-labelledby={`${id}title`} className={cn("@container w-full max-w-4xl gap-0 overflow-clip p-0 text-sm", className)}>
      <div className="p-4 @lg:p-6">
        <h2 id={`${id}title`} className="text-muted-foreground">
          {title}
        </h2>
        <div className="mt-2 text-lg leading-12 text-pretty @lg:text-xl @lg:leading-13">
          On one day,{field("people", "People on one day", 50)}people send{field("messages", "Messages from each person", 1)}messages each. A message has{field("question", "Words in a message", 5)}
          words, and the answer has{field("answer", "Words in an answer", 10)}words. Each time, the AI also reads{field("reads", "Words it reads each time", 100)}words of instructions and files.
        </div>
      </div>

      {!model && <WithoutPrices failed={failed} loading={!models} onRetry={onRetry} />}
      {model && (
        <div className="grid border-t @3xl:grid-cols-2">
          <div className="p-4 @lg:p-6 @3xl:border-e">
            <h3 id={`${id}models`} className="text-base font-semibold">
              Each month, by model
            </h3>
            <RadioGroup aria-labelledby={`${id}models`} value={model.id} onValueChange={(value) => change({ model: String(value) })} className="mt-3 -mb-3 flex flex-col gap-1 -mx-3">
              {models!.map((one, index) => (
                <label key={one.id} className="grid cursor-pointer grid-cols-[auto_minmax(0,1fr)_auto] items-center gap-x-3 rounded-lg px-3 py-3 transition-colors hover:bg-accent has-data-checked:bg-muted motion-reduce:transition-none">
                  <Radio value={one.id} />
                  <span className="min-w-0">
                    <span className="font-medium wrap-anywhere">{one.name}</span>
                    {one.goodAt && <span className="block text-xs text-pretty text-muted-foreground">{one.goodAt}</span>}
                  </span>
                  <span className="text-base font-semibold tabular-nums">{moneyInMonth(all[index])}</span>
                  <span aria-hidden="true" className="col-start-2 col-end-4 mt-2 h-1.5 overflow-hidden rounded-full bg-secondary">
                    <span
                      className={cn("block h-full origin-left rounded-full transition-[scale,background-color] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none rtl:origin-right", one === model ? "bg-foreground" : "bg-muted-foreground/50")}
                      style={{ scale: `${all[index] / most} 1` }}
                    />
                  </span>
                </label>
              ))}
            </RadioGroup>
          </div>

          <section aria-label={`${model.name} in detail`} className="flex flex-col p-4 @max-3xl:border-t @lg:p-6">
            <h3 className="text-base font-semibold wrap-anywhere">{model.name}</h3>
            <p className="mt-1 flex flex-wrap items-baseline gap-x-2">
              <AnimatedCounter value={cost.total} format={monthly(cost.total)} locale={locale} className="text-4xl leading-12 font-semibold tracking-tight @lg:text-5xl @lg:leading-14" />
              <span className="text-muted-foreground">a month</span>
            </p>
            {cost.total > 0 && (
              <p className="mt-1 text-pretty text-muted-foreground tabular-nums">
                That is {money(cost.total / use.people)} for each person who uses it every day. {largest?.most}
              </p>
            )}

            {/* The parts stand close together, and the empty track shows when nothing is used. */}
            <div aria-hidden="true" className="mt-5 flex h-3 gap-0.5 overflow-hidden rounded-full bg-secondary">
              {parts.map(({ id, color }) => (
                <span key={id} className={cn("transition-[flex-grow] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none", color)} style={{ flex: `${cost.total ? cost[id] / cost.total : 0} 0 0` }} />
              ))}
            </div>
            <dl className="mt-4 flex flex-col gap-2 tabular-nums">
              {parts.map(({ id, name, color }, index) => (
                <div key={id} className="flex items-center gap-2.5">
                  <dt className="flex min-w-0 flex-1 items-center gap-2.5">
                    <span aria-hidden="true" className={cn("size-2.5 shrink-0 rounded-full", color)} />
                    {name}
                  </dt>
                  <dd className="font-medium">{moneyInMonth(most >= 100 && cost[id] >= 1 ? whole[index] : cost[id])}</dd>
                </div>
              ))}
            </dl>

            {model.price.cached !== undefined && use.reads > 0 && (
              <label className={cn("mt-5 flex cursor-pointer items-center gap-4 rounded-lg p-4 transition-colors motion-reduce:transition-none", reuse ? "bg-green-soft text-green-ink" : "bg-muted")}>
                <span className="min-w-0 flex-1">
                  <span className="font-medium">Remember instructions and files</span>
                  <span className={cn("block text-pretty tabular-nums", !reuse && "text-muted-foreground")}>
                    {reuse ? `This saves ${moneyInMonth(saved)} a month.` : `It can keep the instructions and files ready. That would save ${moneyInMonth(saved)} a month.`}
                  </span>
                </span>
                <Switch checked={reuse} onCheckedChange={(to) => change({ reuse: to })} />
              </label>
            )}
            {children && <div className="mt-auto pt-4 text-pretty text-muted-foreground">{children}</div>}
          </section>
        </div>
      )}
    </Card>
  );
}

/** What stands below the sentence while there is no price. People can fill in the sentence already. */
function WithoutPrices({ failed, loading, onRetry }: { failed: boolean; loading: boolean; onRetry?: () => void }) {
  if (failed)
    return (
      <div className="border-t p-4 @lg:p-6">
        <Alert
          type="error"
          title="The prices did not load"
          action={
            onRetry && (
              <Button size="sm" variant="secondary" className="pointer-coarse:h-10" onClick={onRetry}>
                Try again
              </Button>
            )
          }
        >
          Your numbers are still here.
        </Alert>
      </div>
    );
  if (!loading)
    return (
      <div role="status" className="grid justify-items-center border-t px-4 py-14 text-center @lg:px-6">
        <p className="text-base font-semibold">No models yet</p>
        <p className="mt-1 max-w-sm text-pretty text-muted-foreground">Choose a model for this feature first. Then its cost shows here.</p>
      </div>
    );
  return (
    <div className="grid border-t @3xl:grid-cols-2">
      <p role="status" className="sr-only">
        Loading the prices
      </p>
      <div aria-hidden="true" className="flex flex-col gap-7 p-4 @lg:p-6 @3xl:border-e">
        <Skeleton className="h-5 w-40" />
        {["w-28", "w-36", "w-32"].map((width) => (
          <div key={width} className="grid grid-cols-[1.25rem_1fr_3rem] items-center gap-x-3 gap-y-3">
            <Skeleton className="size-5 rounded-full" />
            <Skeleton className={cn("h-4", width)} />
            <Skeleton className="h-4" />
            <Skeleton className="col-span-2 col-start-2 h-1.5 rounded-full" />
          </div>
        ))}
      </div>
      <div aria-hidden="true" className="flex flex-col gap-4 p-4 @max-3xl:border-t @lg:p-6">
        <Skeleton className="h-5 w-32" />
        <Skeleton className="h-12 w-44" />
        <Skeleton className="h-3 w-full rounded-full" />
        {[0, 1, 2].map((index) => (
          <div key={index} className="flex justify-between">
            <Skeleton className="h-4 w-36" />
            <Skeleton className="h-4 w-12" />
          </div>
        ))}
      </div>
    </div>
  );
}
