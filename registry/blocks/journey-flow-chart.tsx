"use client";

import { type CSSProperties, type KeyboardEvent, useId } from "react";
import { useTween } from "@/components/presets/chart-parts";
import type { JourneyFlow } from "@/components/presets/journey-flow-sums";
import { cn } from "@/lib/utils";

const height = 390;
const gap = 12;
/** The room above each bar for its name and number, so they never lie on a band. */
const head = 38;
/** How much of its band a stop needs to write in it how many leave. */
const inside = 28;
/** Bands go straight on beside the words, and only turn after them. */
const straight = 0.66;
const f = (number: number) => number.toFixed(2);

/** A band from one height to another, as wide as the two places are apart. */
function band(x1: number, y1: number, x2: number, y2: number, thick: number) {
  const turn = x1 + (x2 - x1) * straight;
  const middle = (turn + x2) / 2;
  return `M${f(x1)} ${f(y1)}H${f(turn)}C${f(middle)} ${f(y1)} ${f(middle)} ${f(y2)} ${f(x2)} ${f(y2)}V${f(y2 + thick)}C${f(middle)} ${f(y2 + thick)} ${f(middle)} ${f(y1 + thick)} ${f(turn)} ${f(y1 + thick)}H${f(x1)}Z`;
}

/** The largest scale at which every step still fits, with its words. With very many stops the chart gets higher instead. */
const getScale = (steps: JourneyFlow["steps"]) => Math.min(...steps.map((list) => Math.max(height - list.length * (head + gap) + gap, 120) / Math.max(1, list.reduce((sum, { people }) => sum + people, 0))));

interface ChartProps {
  flow: JourneyFlow;
  /** How many people of the chosen stop are at each place. */
  traced?: Map<string, number>;
  selected?: string;
  /** The stop that loses the most people. */
  worst?: string;
  onSelect: (key: string) => void;
  onPoint: (key?: string) => void;
  nameOf: (screen?: string) => string;
  write: (people: number) => string;
  percent: (part: number, whole: number) => string;
}

export function JourneyFlowChart({ flow, traced, selected, worst, onSelect, onPoint, nameOf, write, percent }: ChartProps) {
  const fade = useId();
  const { steps, links } = flow;
  const scale = getScale(steps);
  const tallest = Math.max(...steps.map((list) => list.reduce((sum, { people }) => sum + head + Math.max(people * scale, 3) + gap, -gap)));
  const stops = steps.flat();

  const target: Record<string, number> = {};
  for (const list of steps) {
    let y = 0;
    for (const { key, people } of list) {
      Object.assign(target, { [`y ${key}`]: y + head, [`h ${key}`]: people * scale });
      y += head + Math.max(people * scale, 3) + gap;
    }
  }
  const order = new Map(stops.map(({ key }, index) => [key, index]));
  for (const { key, people } of stops) {
    // Bands leave and arrive in the order of the stops at their other end. Who leaves the app is at the bottom.
    let [out, into] = [0, 0];
    for (const link of links.filter(({ from }) => from === key).sort((a, b) => order.get(a.to)! - order.get(b.to)!)) {
      target[`a ${link.key}`] = target[`y ${key}`] + out;
      out += link.people * scale;
    }
    for (const link of links.filter(({ to }) => to === key).sort((a, b) => order.get(a.from)! - order.get(b.from)!)) {
      target[`b ${link.key}`] = target[`y ${key}`] + into;
      into += link.people * scale;
    }
    target[`l ${key}`] = target[`y ${key}`] + people * scale;
  }
  for (const link of links) target[`w ${link.key}`] = link.people * scale;
  const now = useTween(target, 400);

  const last = Math.max(steps.length - 1, 1);
  const x = (step: number) => (step / last) * 100;
  const stop = Math.max(stops.findIndex(({ key }) => key === selected), 0);

  /** One stop for the tab key. Left and right go to the next step, up and down stay in it. */
  function move(event: KeyboardEvent<HTMLElement>, step: number, index: number) {
    const across = { ArrowRight: 1, ArrowLeft: -1 }[event.key] ?? 0;
    const down = { ArrowDown: 1, ArrowUp: -1 }[event.key] ?? 0;
    if (!across && !down) return;
    event.preventDefault();
    const list = steps[Math.min(Math.max(step + across, 0), steps.length - 1)];
    const next = list[Math.min(Math.max(index + down, 0), list.length - 1)];
    const button = [...(event.currentTarget.closest("[data-flow]")?.querySelectorAll<HTMLElement>("[data-stop]") ?? [])].find((element) => element.dataset.stop === next.key);
    button?.focus();
    button?.scrollIntoView({ block: "nearest", inline: "nearest" });
  }

  return (
    <div className="overflow-x-auto [mask-image:linear-gradient(to_right,#000_calc(100%-1.5rem),transparent)] px-4 pt-1 pb-3 [scrollbar-width:thin] @lg:px-5">
      {/* On a phone three whole steps fit, and the bar of the fourth shows that there is more. */}
      <div dir="ltr" data-flow="" className="min-w-[calc(6rem+var(--steps)*8.25rem)] pe-24 text-xs @max-md:min-w-[calc(6rem+var(--steps)*(33cqw-0.75rem))]" style={{ "--steps": last } as CSSProperties}>
        <div aria-hidden="true" className="relative mb-3 h-4 text-muted-foreground">
          {steps.map((_, step) => (
            <span key={step} className="absolute whitespace-nowrap" style={{ left: `${x(step)}%` }}>
              {step === 0 ? "Start" : `Step ${step + 1}`}
            </span>
          ))}
        </div>
        <div className="relative" style={{ height: Math.ceil(tallest) }}>
          <svg viewBox={`0 0 100 ${Math.ceil(tallest)}`} preserveAspectRatio="none" className="absolute inset-0 size-full overflow-visible" aria-hidden="true">
            <linearGradient id={fade}>
              <stop stopColor="var(--destructive)" stopOpacity="0.42" />
              <stop offset="1" stopColor="var(--destructive)" stopOpacity="0" />
            </linearGradient>
            {links.map((link) => {
              const [from, to] = [stops[order.get(link.from)!], stops[order.get(link.to)!]];
              const [a, b, thick] = [now[`a ${link.key}`], now[`b ${link.key}`], now[`w ${link.key}`]];
              const part = (traced?.get(link.key) ?? 0) / link.people;
              const tone = to.isGoal ? "fill-success" : "fill-chart-1";
              return (
                <g key={link.key} className={tone}>
                  <path d={band(x(from.step), a, x(to.step), b, Math.max(thick, 1))} className="transition-[fill-opacity] duration-150 motion-reduce:transition-none" fillOpacity={traced ? 0.06 : 0.12} />
                  {part > 0 && <path d={band(x(from.step), a, x(to.step), b, Math.max(thick * part, 1))} fillOpacity="0.45" />}
                </g>
              );
            })}
            {/* Who leaves fades out below. */}
            {stops.map(({ key, step, left, people }) => {
              const part = traced ? (traced.get(`left ${key}`) ?? 0) / (left || 1) : 1;
              const thick = left * (now[`h ${key}`] / people);
              if (thick <= 0 || part <= 0) return null;
              const reach = 34 / last;
              return <path key={key} d={band(x(step), now[`l ${key}`] - thick, x(step) + reach, now[`l ${key}`] - thick + 6, Math.max(thick * part, 1))} fill={`url(#${fade})`} />;
            })}
          </svg>
          {steps.map((list, step) => (
            <ul key={step} aria-label={step === 0 ? "Start" : `Step ${step + 1}`}>
              {list.map(({ key, screen, people, left, isGoal }, index) => {
                const size = now[`h ${key}`];
                const share = traced?.get(key) ?? 0;
                const isFaint = traced && share === 0;
                const hasRoom = (target[`h ${key}`] * (people - left)) / people >= inside;
                return (
                  <li key={key} className="absolute" style={{ left: `${x(step)}%`, top: now[`y ${key}`] - head, height: head + Math.max(size, 3) }}>
                    <button
                      type="button"
                      data-stop={key}
                      aria-pressed={selected === key}
                      tabIndex={order.get(key) === stop ? 0 : -1}
                      onClick={() => onSelect(key)}
                      onKeyDown={(event) => move(event, step, index)}
                      onPointerEnter={(event) => event.pointerType === "mouse" && onPoint(key)}
                      onPointerLeave={() => onPoint()}
                      onFocus={(event) => event.currentTarget.matches(":focus-visible") && onPoint(key)}
                      onBlur={() => onPoint()}
                      className={cn("group flex h-full cursor-pointer flex-col items-start rounded-sm text-start outline-ring focus-visible:outline-2 focus-visible:outline-offset-2", isFaint && "text-muted-foreground")}
                    >
                      <span className="block max-w-28 shrink-0 leading-4" style={{ height: head }}>
                        <span className={cn("block truncate font-medium", selected === key && "underline underline-offset-4")}>{nameOf(screen)}</span>{" "}
                        <span className={cn("block whitespace-nowrap tabular-nums", !isFaint && "text-foreground/75")}>
                          {share > 0 && share !== people ? (
                            <>
                              {write(share)}{" "}
                              {/* A phone has no room for both numbers, and the next step stands right beside it. */}
                              <span className="@max-md:sr-only">of {write(people)}</span>
                            </>
                          ) : (
                            write(people)
                          )}{" "}
                          <span className="sr-only">people</span>
                        </span>
                      </span>{" "}
                      <span className="flex gap-1.5">
                        <span className={cn("w-1.5 shrink-0 rounded-full transition-[scale,opacity] group-hover:scale-x-150 motion-reduce:transition-none", isGoal ? "bg-success" : screen === undefined ? "bg-muted-foreground" : "bg-chart-1", isFaint && "opacity-30")} style={{ height: Math.max(size, 3), backgroundImage: left > 0 ? `linear-gradient(to top, var(--destructive) ${f((left / people) * 100)}%, transparent 0)` : undefined }} />
                        {left > 0 && (
                          <span className={cn("mt-1 h-fit whitespace-nowrap tabular-nums", (traced || !hasRoom) && "sr-only", key === worst ? "rounded-full bg-red-soft px-2 py-0.5 font-medium text-red-ink" : "py-0.5 text-foreground/75")}>{percent(left, people)} leave</span>
                        )}
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          ))}
        </div>
      </div>
    </div>
  );
}
