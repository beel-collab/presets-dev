"use client";

import { type ComponentProps, type ReactNode, useId, useState } from "react";
import { Badge } from "@/components/presets/badge";
import { Card } from "@/components/presets/card";
import { compareModels, costOf, type ModelFacts, type ModelUsage, pagesOf, pageTime } from "@/components/presets/model-card-facts";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/presets/select";
import { Slider } from "@/components/presets/slider";
import { cn } from "@/lib/utils";

export type { ModelFacts, ModelUsage } from "@/components/presets/model-card-facts";

export interface ModelCardProps extends Omit<ComponentProps<"div">, "children"> {
  model: ModelFacts;
  /** Models people can hold next to it. With one or more, the facts are bars. */
  others?: ModelFacts[];
  /** The id of the other model. */
  against?: string;
  /** By default the first of the others. */
  defaultAgainst?: string;
  onAgainstChange?: (id: string) => void;
  /** What people send in one message. With it, a slider shows what the model costs in a month. */
  usage?: ModelUsage;
  /** Your logo or drawing for the model. By default the first letter of its name. */
  icon?: ReactNode;
  currency?: string;
  locale?: string;
  /** One button, such as "Use this model". */
  children?: ReactNode;
}

interface Fact {
  name: string;
  /** What the number means in daily life. */
  hint: string;
  value?: number;
  write: (value: number) => string;
  of: (model: ModelFacts) => number | undefined;
}

/** One AI model at a glance: what it is good at, what it costs, how fast it is and how much it keeps in mind. */
export function ModelCard({ model, others = [], against, defaultAgainst, onAgainstChange, usage, icon, currency = "USD", locale = "en-US", className, children, ...props }: ModelCardProps) {
  const id = useId();
  const [own, setOwn] = useState(defaultAgainst);
  const rest = others.filter((one) => one.id !== model.id);
  const other = rest.find((one) => one.id === (against ?? own)) ?? rest[0];

  const money = new Intl.NumberFormat(locale, { style: "currency", currency, minimumFractionDigits: 0, maximumFractionDigits: 3 }).format;
  const compact = new Intl.NumberFormat(locale, { notation: "compact", maximumFractionDigits: 1 }).format;
  const facts: Fact[] = [
    { name: "Price to read", hint: "a million tokens", write: money, of: (one) => one.price?.read },
    { name: "Price to write", hint: "a million tokens", write: money, of: (one) => one.price?.write },
    { name: "Speed", hint: model.speed ? `a page in ${pageTime(model.speed, locale)}` : "", write: (value) => `${compact(value)} tokens/s`, of: (one) => one.speed },
    { name: "Memory", hint: model.memory ? `about ${pagesOf(model.memory, locale)} pages` : "", write: (value) => `${compact(value)} tokens`, of: (one) => one.memory },
  ];
  const shown = other ? [model, other] : [model];
  const whole = new Intl.NumberFormat(locale, { maximumFractionDigits: 0 }).format;
  const bill = (cost: number) => new Intl.NumberFormat(locale, { style: "currency", currency, minimumFractionDigits: cost < 10 ? 2 : 0, maximumFractionDigits: cost < 10 ? 2 : 0 }).format(cost);
  const most = usage?.most ?? 100_000;
  const step = Math.max(Math.round(most / 100), 1);
  const [messages, setMessages] = useState(usage?.messages ?? Math.round(most / 5 / step) * step);
  const canCost = usage !== undefined && model.price !== undefined;
  const highest = canCost ? Math.max(...shown.map((one) => costOf(one, usage, most) ?? 0)) || 1 : 1;
  const results = model.results ?? [];
  const hasMore = canCost || results.length > 0;
  const known = facts.filter(({ of }) => of(model) !== undefined);

  return (
    <Card data-slot="model-card" role="group" aria-labelledby={`${id}name`} className={cn("@container w-full gap-0 p-0 text-sm", other ? "max-w-3xl" : "max-w-md", className)} {...props}>
      <div className={cn("grid flex-1", other && "@2xl:grid-cols-[minmax(0,2fr)_minmax(0,3fr)]")}>
        <div className="flex flex-col p-4 @md:p-5">
          <div className="flex items-center gap-3.5">
            <span aria-hidden="true" className="grid size-12 shrink-0 place-items-center overflow-hidden rounded-xl bg-purple-soft text-xl font-semibold text-purple-ink [&_svg]:size-6">
              {icon ?? Array.from(model.name)[0]}
            </span>
            <div className="min-w-0">
              <h3 id={`${id}name`} className="text-xl leading-7 font-semibold tracking-tight wrap-anywhere">
                {model.name}
              </h3>
              {model.maker && <p className="text-muted-foreground wrap-anywhere">{model.maker}</p>}
            </div>
          </div>
          <p className={cn("mt-4 text-base text-pretty", other && "@2xl:text-lg @2xl:leading-7")}>{model.goodAt}</p>
          {model.can && model.can.length > 0 && (
            <ul aria-label="It can" className="mt-4 flex flex-wrap gap-1.5">
              {model.can.map((one) => (
                <li key={one} className="max-w-full">
                  <Badge variant="secondary">{one}</Badge>
                </li>
              ))}
            </ul>
          )}
          {/* Alone, the numbers are a quiet list. Without another model a bar would say nothing. */}
          {!other && known.length > 0 && (
            <dl className="mt-auto grid grid-cols-2 gap-4 pt-4 before:col-span-2 before:mb-1 before:border-t before:border-border">
              {known.map(({ name, hint, write, of }) => (
                <div key={name}>
                  <dt className="text-muted-foreground">{name}</dt>
                  <dd className="mt-0.5 text-base font-semibold tabular-nums">{write(of(model)!)}</dd>
                  <dd className="text-xs text-muted-foreground">{hint}</dd>
                </div>
              ))}
            </dl>
          )}
          {children && <div className={cn("flex flex-wrap gap-2 pt-4", other && "@2xl:pt-5")}>{children}</div>}
        </div>

        {other && (
          <div className={cn("flex flex-col gap-5 bg-muted p-4 @md:p-5", hasMore ? "@2xl:rounded-se-xl" : "rounded-b-xl @2xl:rounded-s-none @2xl:rounded-e-xl")}>
            <div className="flex flex-wrap items-center gap-x-3 gap-y-2">
              <p id={`${id}next`} className="text-muted-foreground">
                Compared with
              </p>
              {rest.length > 1 ? (
                <Select<string>
                  items={Object.fromEntries(rest.map((one) => [one.id, one.name]))}
                  value={other.id}
                  onValueChange={(next) => {
                    if (!next) return;
                    setOwn(next);
                    onAgainstChange?.(next);
                  }}
                >
                  <SelectTrigger aria-labelledby={`${id}next`} className="w-fit max-w-full bg-card font-medium">
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    {rest.map((one) => (
                      <SelectItem key={one.id} value={one.id} description={one.goodAt}>
                        {one.name}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              ) : (
                <p className="font-medium">{other.name}</p>
              )}
            </div>
            <p aria-live="polite" className="text-lg leading-snug font-medium text-pretty">
              {compareModels(model, other, locale)}
            </p>
            <dl className="grid gap-x-6 gap-y-5 @md:grid-cols-2">
              {known.map(({ name, hint, write, of }) => (
                <Pair key={name} name={name} hint={hint} models={[model, other]} values={[of(model), of(other)]} write={write} />
              ))}
            </dl>
            <p aria-hidden="true" className="mt-auto flex flex-wrap gap-x-4 gap-y-1 text-xs text-muted-foreground">
              <Key className="h-2.5 bg-chart-1">{model.name}</Key>
              <Key className="h-1.5 bg-muted-foreground/60">{other.name}</Key>
            </p>
          </div>
        )}
      </div>
      {hasMore && (
        <div className={cn("grid gap-x-10 gap-y-7 border-t p-4 @md:p-5", canCost && results.length > 0 && "@2xl:grid-cols-2")}>
          {canCost && (
            <section aria-labelledby={`${id}cost`}>
              <h4 id={`${id}cost`} className="font-semibold">
                What it costs you
              </h4>
              <p className="mt-0.5 text-muted-foreground tabular-nums">
                <span className="font-medium text-foreground">{whole(messages)}</span> messages a month
              </p>
              <Slider
                aria-label="Messages a month"
                className="mt-3 w-full"
                min={step}
                max={most}
                step={step}
                locale={locale}
                valueLabel={false}
                value={messages}
                onValueChange={(next) => setMessages(next as number)}
              />
              <dl className="mt-4 grid gap-y-3">
                {shown.map((one, index) => {
                  const cost = costOf(one, usage, messages);
                  return (
                    <div key={one.id} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1">
                      <dt className={cn("truncate", index > 0 && "text-muted-foreground")}>{one.name}</dt>
                      <dd className={cn("text-end tabular-nums", index === 0 ? "text-base font-semibold" : "text-muted-foreground")}>{cost === undefined ? "Not known" : bill(cost)}</dd>
                      <span aria-hidden="true" className={cn("col-span-2 overflow-hidden rounded-full bg-secondary", index === 0 ? "h-2.5" : "h-1.5")}>
                        {/* Full is the highest bill on the slider, so both bars grow while people move it. */}
                        <Fill isFirst={index === 0} share={(cost ?? 0) / highest} />
                      </span>
                    </div>
                  );
                })}
              </dl>
              <p className="mt-3 text-xs text-pretty text-muted-foreground tabular-nums">
                Counted with {whole(usage.read)} tokens to read and {whole(usage.write)} to write in each message.
              </p>
            </section>
          )}
          {results.length > 0 && (
            <section aria-labelledby={`${id}tests`}>
              <h4 id={`${id}tests`} className="font-semibold">
                Test results
              </h4>
              <p className="mt-0.5 text-muted-foreground">Tasks it solved without help</p>
              <dl className="mt-4 grid gap-y-4">
                {results.map(({ name, hint = "", solved, of }) => {
                  const its = other?.results?.find((result) => result.name === name);
                  return <Pair key={name} name={name} hint={hint} models={shown} values={other ? [solved / of, its && its.solved / its.of] : [solved / of]} most={1} write={(_, index) => (index > 0 && its ? `${whole(its.solved)} of ${whole(its.of)}` : `${whole(solved)} of ${whole(of)}`)} />;
                })}
              </dl>
            </section>
          )}
        </div>
      )}
    </Card>
  );
}

/** The same fact of one or two models. Both bars end at the same place, so their lengths can be compared. */
function Pair({ name, hint, models, values, most, write }: { name: string; hint: string; models: ModelFacts[]; values: (number | undefined)[]; most?: number; write: (value: number, index: number) => string }) {
  const full = most ?? (Math.max(...values.map((value) => value ?? 0)) || 1);
  return (
    <div className="grid grid-cols-[minmax(0,1fr)_minmax(5.25rem,auto)] content-start items-center gap-x-3 gap-y-1.5">
      <dt className="col-span-2 flex flex-wrap items-baseline justify-between gap-x-3">
        <span className="font-semibold">{name}</span>
        <span className="text-xs text-muted-foreground">{hint}</span>
      </dt>
      {values.map((value, index) => (
        <dd key={index} className="contents">
          <span aria-hidden="true" className={cn("overflow-hidden rounded-full", index === 0 ? "h-2.5" : "h-1.5", most && "bg-secondary")}>
            <Fill isFirst={index === 0} share={(value ?? 0) / full} />
          </span>
          <span className={cn("text-end tabular-nums", index === 0 ? "font-semibold" : "text-xs text-muted-foreground")}>
            <span className="sr-only">{models[index].name}: </span>
            {value === undefined ? "Not known" : write(value, index)}
          </span>
        </dd>
      ))}
    </div>
  );
}

/** It moves instead of growing, so its round end keeps its shape. */
function Fill({ isFirst, share }: { isFirst: boolean; share: number }) {
  return (
    <span
      className={cn("block h-full rounded-full transition-[translate] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none rtl:-scale-x-100", isFirst ? "bg-chart-1" : "bg-muted-foreground/60")}
      style={{ translate: `${-100 + Math.max(Math.min(share, 1) * 100, 2)}% 0` }}
    />
  );
}

function Key({ className, children }: { className: string; children: ReactNode }) {
  return (
    <span className="flex min-w-0 items-center gap-1.5">
      <span className={cn("w-4 shrink-0 rounded-full", className)} />
      <span className="truncate">{children}</span>
    </span>
  );
}
