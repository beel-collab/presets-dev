"use client";

import { useEffect, useId, useRef, useState, useSyncExternalStore } from "react";
import { Sparkline } from "@/components/presets/sparkline";
import { cn } from "@/lib/utils";

const tones = {
  green: "bg-green-soft/60 text-green-ink",
  blue: "bg-blue-soft/60 text-blue-ink",
  purple: "bg-purple-soft/60 text-purple-ink",
  yellow: "bg-yellow-soft/60 text-yellow-ink",
};
const order = Object.keys(tones) as (keyof typeof tones)[];

export type StatPicture =
  /** One hundred dots. The value says how many are filled. */
  | { type: "dots" }
  /** How many fall in each step, such as orders per 15 minutes. The columns up to the value are filled. */
  | { type: "columns"; counts: number[]; step: number }
  /** How the number grew, oldest first. The last one is the value. */
  | { type: "line"; values: number[] }
  /** Shares of 100, such as five stars, four stars, and so on. The names stand in front, best one or two letters. */
  | { type: "bars"; shares: number[]; names?: string[] };

export interface Stat {
  value: number;
  /** Digits after the point. */
  decimals?: number;
  /** Written right after the number, such as "%" or " min". */
  suffix?: string;
  label: string;
  /** What the number was counted from. */
  proof: string;
  picture?: StatPicture;
  /** The colors take turns if you leave it out. */
  tone?: keyof typeof tones;
}

export interface StatsBandProps {
  /** Numbers you can prove. */
  stats: Stat[];
  title: string;
  /** A sentence below the title. */
  text?: string;
  /** "cards" has colored boxes, "plain" only large numbers next to the title, "divided" one row with thin lines. */
  layout?: "cards" | "plain" | "divided";
  /** The language the numbers are written in. */
  locale?: string;
}

/** How far the count is goes from 0 to 1. The number and its picture get the same, so they always agree. */
function valueAt({ value, picture }: Stat, progress: number) {
  if (progress === 1) return value;
  return picture?.type === "line" && picture.values.length > 1 ? between(picture.values, progress) : value * progress;
}

function write({ decimals = 0, suffix = "" }: Stat, value: number, locale: string) {
  return new Intl.NumberFormat(locale, { minimumFractionDigits: decimals, maximumFractionDigits: decimals }).format(value) + suffix;
}

function Picture({ stat, progress }: { stat: Stat; progress: number }) {
  const { picture, value } = stat;
  if (picture?.type === "dots") return <Dots filled={value * progress} />;
  if (picture?.type === "columns") return <Columns {...picture} value={value * progress} />;
  if (picture?.type === "bars") return <Bars {...picture} progress={progress} />;
  if (picture?.type === "line") {
    return (
      <Sparkline
        values={picture.values}
        last
        className="-mx-[3px] flex h-full w-auto text-current"
        style={{ clipPath: `inset(-4px ${100 - progress * 100}% -4px -4px)` }}
      />
    );
  }
}

/** The value somewhere along the list: 0 is the first, 1 is the last. */
function between(values: number[], progress: number) {
  const place = progress * (values.length - 1);
  const before = Math.min(Math.floor(place), values.length - 2);
  return values[before] + (values[before + 1] - values[before]) * (place - before);
}

/** One hundred dots. The empty ones stay visible, because they are the point. */
function Dots({ filled }: { filled: number }) {
  return (
    <span className="grid h-full grid-cols-[repeat(25,auto)] content-between justify-between">
      {Array.from({ length: 100 }, (_, index) => (
        <span key={index} className={cn("size-1.75 rounded-full border border-current", index < Math.round(filled) && "bg-current")} />
      ))}
    </span>
  );
}

/** The columns fill as the value passes them. */
function Columns({ counts, step, value }: { counts: number[]; step: number; value: number }) {
  const most = Math.max(...counts, 1);
  return (
    <span className="flex h-full items-end gap-1">
      {counts.map((count, index) => (
        <span
          key={index}
          className={cn("flex-1 rounded-[2px]", value >= index * step + step / 2 ? "bg-current" : "bg-current/25")}
          style={{ height: `${(count / most) * 100}%` }}
        />
      ))}
    </span>
  );
}

function Bars({ shares, names, progress }: { shares: number[]; names?: string[]; progress: number }) {
  return (
    <span className="flex h-full flex-col justify-between">
      {shares.map((share, index) => (
        <span key={index} className="flex items-center gap-2.5 text-xs leading-none font-medium tabular-nums">
          {names && <span className="min-w-2 text-center">{names[index]}</span>}
          <span className="h-1.25 flex-1 overflow-hidden rounded-full bg-current/15">
            <span className="block h-full origin-left rounded-full bg-current" style={{ scale: `${(share / 100) * progress} 1` }} />
          </span>
        </span>
      ))}
    </span>
  );
}

const never = () => () => {};

/** Counts from 0 to 1 once, when the element comes into view. Without JavaScript or motion it is always 1. */
function useArrival(delay: number, duration = 900) {
  // The server sends the finished numbers. When people are already looking at them, they stay.
  const isInBrowser = useSyncExternalStore(never, () => true, () => false);
  const [progress, setProgress] = useState(isInBrowser ? 0 : 1);
  const [wasSent] = useState(!isInBrowser);
  const ref = useRef<HTMLLIElement>(null);

  useEffect(() => {
    const element = ref.current;
    if (!element) return;
    let frame = 0;
    let isFirst = true;
    const observer = new IntersectionObserver(
      ([entry]) => {
        const stays = isFirst && wasSent && entry.boundingClientRect.top < innerHeight;
        isFirst = false;
        if (stays || matchMedia("(prefers-reduced-motion: reduce)").matches) {
          setProgress(1);
          return observer.disconnect();
        }
        if (!entry.isIntersecting) return setProgress(0);
        observer.disconnect();
        const startedAt = performance.now() + delay;
        frame = requestAnimationFrame(function draw(now) {
          const done = Math.min(Math.max((now - startedAt) / duration, 0), 1);
          setProgress(1 - (1 - done) ** 3);
          if (done < 1) frame = requestAnimationFrame(draw);
        });
      },
      { threshold: 0.6 },
    );
    observer.observe(element);
    return () => {
      observer.disconnect();
      cancelAnimationFrame(frame);
    };
  }, [delay, duration, wasSent]);

  return { ref, progress };
}

const lists = {
  cards: "grid gap-4 @lg:grid-cols-2 @4xl:grid-cols-4",
  plain: "grid gap-x-10 gap-y-12 @lg:grid-cols-2",
  // The lines at the outer edge are cut off, so only those between two numbers are left.
  divided: "grid overflow-clip border-y @lg:grid-cols-2 @4xl:grid-cols-4",
};
const boxes = {
  cards: "rounded-3xl p-6 @3xl:p-7",
  plain: "",
  divided: "-ms-px -mt-px border-s border-t px-6 py-8",
};

export function StatsBand({ stats, title, text, layout = "cards", locale = "en" }: StatsBandProps) {
  const titleId = useId();
  const isPlain = layout === "plain";
  return (
    <section aria-labelledby={titleId} data-layout={layout} className="@container w-full px-4 py-16 @3xl:py-20">
      <div className={cn("mx-auto max-w-6xl", isPlain && "@4xl:grid @4xl:grid-cols-[minmax(0,5fr)_minmax(0,7fr)] @4xl:gap-16")}>
        <div>
          <h2 id={titleId} className="max-w-xl text-3xl font-semibold tracking-tight text-balance @3xl:text-[2.625rem] @3xl:leading-[1.15]">
            {title}
          </h2>
          {text && <p className="mt-3 max-w-lg text-lg text-pretty text-muted-foreground">{text}</p>}
        </div>
        <ul className={cn("mt-10", lists[layout], isPlain && "@4xl:mt-1")}>
          {stats.map((stat, index) => (
            <StatItem key={stat.label} stat={stat} layout={layout} tone={stat.tone ?? order[index % order.length]} locale={locale} delay={index * 90} />
          ))}
        </ul>
      </div>
    </section>
  );
}

function StatItem({ stat, layout, tone, locale, delay }: { stat: Stat; layout: keyof typeof boxes; tone: keyof typeof tones; locale: string; delay: number }) {
  const { ref, progress } = useArrival(delay);
  const isCard = layout === "cards";
  return (
    <li ref={ref} className={cn(boxes[layout], isCard && tones[tone])}>
      {stat.picture && layout !== "plain" && (
        <div aria-hidden="true" className={cn("mb-8 h-16", !isCard && "text-chart-1")}>
          <Picture stat={stat} progress={progress} />
        </div>
      )}
      <p>
        <span className={cn("block leading-none font-semibold tracking-tight tabular-nums", layout === "plain" ? "text-6xl @3xl:text-7xl" : "text-5xl")}>
          <span aria-hidden="true">{write(stat, valueAt(stat, progress), locale)}</span>
          <span className="sr-only">{write(stat, stat.value, locale)}</span>
        </span>
        <span className="mt-3 block text-base font-semibold text-pretty">{stat.label}</span>
      </p>
      <p className={cn("mt-1 text-sm text-pretty", !isCard && "text-muted-foreground")}>{stat.proof}</p>
    </li>
  );
}
