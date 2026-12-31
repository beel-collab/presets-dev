"use client";

import { type ComponentProps, useEffect, useRef, useState } from "react";
import { Button } from "@/components/presets/button";
import { ChartTable } from "@/components/presets/chart-parts";
import { stepTime, usePlay } from "@/components/presets/chart-play";
import { textWidth, useSize } from "@/components/presets/chart-scale";
import { cn } from "@/lib/utils";

export interface BarChartRaceSeries {
  /** Has to be different from the others. */
  name: string;
  /** One number for each moment. Use null when it was not there yet, or not there any more. */
  values: (number | null)[];
}

const words = { play: "Play", pause: "Pause", moment: "Moment", name: "Name", none: "No number", empty: "No numbers yet" };

export interface BarChartRaceProps extends Omit<ComponentProps<"figure">, "children"> {
  /** What the chart shows, such as "Learners by language". Screen readers say it. */
  label: string;
  data: BarChartRaceSeries[];
  /** The names of the moments from old to new, such as "2026". */
  moments: string[];
  /** The most bars to show at once. The ones below come in when they are large enough. */
  most?: number;
  /** How long it takes from one moment to the next, in milliseconds. */
  duration?: number;
  /** Plays once by itself when people can see it. Not for people who want less motion. */
  autoPlay?: boolean;
  /** How to write the numbers, with the options of Intl.NumberFormat. */
  format?: Intl.NumberFormatOptions;
  locale?: string;
  /** Your own words, such as for another language. */
  names?: Partial<typeof words>;
}

const rowHeight = 40;
const tones = ["bg-blue-soft", "bg-orange-soft", "bg-purple-soft", "bg-green-soft", "bg-pink-soft", "bg-teal-soft", "bg-yellow-soft", "bg-input"];

export function BarChartRace({ label, data, moments, most = 8, duration = 1200, autoPlay = false, format, locale = "en-US", names, className, ...props }: BarChartRaceProps) {
  const text = { ...words, ...names };
  const { isPlaying, isRunning, at, moment, play, stop, goTo } = usePlay(moments.length, stepTime / duration, true);
  /** What screen readers hear after a press. While it plays, the numbers change too fast to say them. */
  const [said, setSaid] = useState("");
  const bars = useRef<HTMLUListElement>(null);
  const start = useRef(play);
  const { width, ref } = useSize({ width: 720, height: 0 });
  const hasNumbers = moments.length > 0 && data.some(({ values }) => values.some((value) => typeof value === "number"));

  useEffect(() => {
    if (!autoPlay || !hasNumbers || !bars.current || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const watch = new IntersectionObserver(
      ([{ isIntersecting }]) => {
        if (!isIntersecting) return;
        watch.disconnect();
        start.current();
      },
      { threshold: 0.6 },
    );
    watch.observe(bars.current);
    return () => watch.disconnect();
  }, [autoPlay, hasNumbers]);

  if (!hasNumbers) {
    return (
      <figure data-slot="bar-chart-race" className={cn("grid h-72 w-full place-items-center text-sm text-muted-foreground", className)} {...props}>
        {text.empty}
      </figure>
    );
  }

  const last = moments.length - 1;
  const all = data.flatMap(({ values }) => values.map((value) => value ?? 0));
  // Between two moments the numbers get no more decimals than your own have.
  const digits = Math.min(Math.max(...all.map((value) => String(value).split(".")[1]?.length ?? 0)), 3);
  const write = new Intl.NumberFormat(locale, { maximumFractionDigits: digits, ...(format?.style === "currency" && { minimumFractionDigits: digits }), ...format }).format;
  const [floor, ceil] = [Math.floor(at), Math.ceil(at)];

  /** The numbers right now, largest first. */
  const now = data
    .map(({ name, values }, index) => {
      const [from, to] = [values[floor], values[ceil]];
      // One that is new or gone does not grow from zero. It comes and goes at its real size.
      const value = typeof from === "number" && typeof to === "number" ? from + (to - from) * (at - floor) : at === floor ? from : null;
      return { name, index, value };
    })
    .sort((a, b) => (b.value ?? -Infinity) - (a.value ?? -Infinity) || a.index - b.index);
  const placeOf = new Map(now.map(({ index }, place) => [index, place]));
  const largest = now[0].value || 1;
  const rows = Math.min(data.length, most);
  const glide = "transition-[width,inset-inline-start] duration-400 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none";
  // Room for the longest number behind the longest bar.
  const room = Math.ceil(Math.max(...[...all.map(write), ""].map(textWidth)) * 1.2) + 12;
  const tell = (index: number) =>
    `${moments[index]}: ${data
      .flatMap(({ name, values }) => (typeof values[index] === "number" ? [{ name, value: values[index] }] : []))
      .sort((a, b) => b.value - a.value)
      .slice(0, 3)
      .map(({ name, value }) => `${name} ${write(value)}`)
      .join(", ")}`;

  return (
    <figure data-slot="bar-chart-race" className={cn("relative w-full text-sm", className)} {...props}>
      <div ref={ref} className="absolute inset-x-0 h-px" />
      <p aria-hidden="true" className="text-3xl leading-none font-semibold tracking-tight tabular-nums">
        {moments[moment]}
      </p>
      <p role="status" className="sr-only">
        {said}
      </p>
      <ul ref={bars} aria-label={`${label}, ${moments[moment]}`} className="relative mt-5 overflow-hidden" style={{ height: rows * rowHeight - 6 }}>
        {data.map(({ name }, index) => {
          const place = placeOf.get(index) ?? rows;
          const value = now[place]?.value;
          const number = typeof value === "number" && write(value);
          const shown = typeof value === "number" && place < rows;
          const size = `calc((100% - ${room}px) * ${Math.max((value ?? 0) / largest, 0.004).toFixed(4)})`;
          const end = `calc(${size} + 8px)`;
          const nameWidth = textWidth(name) * 1.2;
          const fits = (width - room) * ((value ?? 0) / largest) > nameWidth + 20;
          return (
            <li
              key={name}
              aria-hidden={!shown}
              className={cn("absolute inset-x-0 top-0 flex items-center transition-[transform,opacity] duration-400 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none", !shown && "opacity-0")}
              style={{ height: rowHeight - 6, transform: `translateY(${Math.min(place, rows) * rowHeight}px)`, zIndex: rows - place }}
            >
              <span aria-hidden="true" className={cn(// The edge keeps two bars apart while one passes the other.
                "absolute inset-y-0 start-0 rounded-md ring-2 ring-card", tones[index % tones.length], !isRunning && glide)} style={{ width: size }} />
              {/* A name that does not fit in its bar stands behind it. */}
              <span className={cn("absolute font-medium whitespace-nowrap", glide, isRunning && "duration-200")} style={{ insetInlineStart: fits ? 12 : end }}>
                {name}
                {/* The number comes right after the name, so the space between them is the same in every row. */}
                {!fits && <span className="ms-2 font-normal text-muted-foreground tabular-nums">{number}</span>}
              </span>
              {fits && (
                <span className={cn("absolute whitespace-nowrap text-muted-foreground tabular-nums", !isRunning && glide)} style={{ insetInlineStart: end }}>
                  {number}
                </span>
              )}
            </li>
          );
        })}
      </ul>
      <div className="mt-5 flex items-center gap-3 pb-4">
        <Button
          size="icon"
          aria-label={isPlaying ? text.pause : text.play}
          disabled={last === 0}
          onClick={() => {
            if (isPlaying) setSaid(tell(stop()));
            else {
              play();
              setSaid("");
            }
          }}
          className="rounded-full"
        >
          <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
            <path d={isPlaying ? "M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" : "M8 5.2v13.6a.8.8 0 0 0 1.2.7l10.6-6.8a.8.8 0 0 0 0-1.4L9.2 4.5a.8.8 0 0 0-1.2.7Z"} />
          </svg>
        </Button>
        {last > 0 && (
          <div className="group relative h-9 min-w-0 flex-1">
            <div aria-hidden="true" className="absolute inset-x-3 top-1/2 h-1.5 -translate-y-1/2 rounded-full bg-secondary outline-offset-8 outline-ring group-has-focus-visible:outline-2">
              <span className="absolute inset-y-0 start-0 rounded-full bg-primary" style={{ width: `${(at / last) * 100}%` }} />
              <span className="absolute top-1/2 size-4.5 -translate-1/2 rounded-full bg-primary transition-[scale] duration-150 group-active:scale-115 motion-reduce:transition-none rtl:translate-x-1/2" style={{ insetInlineStart: `${(at / last) * 100}%` }} />
            </div>
            <input
              type="range"
              aria-label={text.moment}
              aria-valuetext={tell(moment)}
              min={0}
              max={last}
              value={moment}
              onChange={(event) => {
                goTo(Number(event.target.value));
                setSaid("");
              }}
              // The invisible knob is 24 pixels wide, so its middle is always on the line.
              className="absolute inset-0 size-full cursor-pointer touch-pan-y appearance-none opacity-0 [&::-moz-range-thumb]:size-6 [&::-moz-range-thumb]:border-0 [&::-webkit-slider-thumb]:size-6 [&::-webkit-slider-thumb]:appearance-none"
            />
            <p aria-hidden="true" className="absolute inset-x-3 top-full flex justify-between text-xs text-muted-foreground">
              <span>{moments[0]}</span>
              <span>{moments[last]}</span>
            </p>
          </div>
        )}
      </div>
      <ChartTable caption={label} head={[text.name, ...moments]} rows={data.map(({ name, values }) => [name, ...moments.map((_, index) => (typeof values[index] === "number" ? write(values[index]) : text.none))])} />
    </figure>
  );
}
