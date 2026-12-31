"use client";

import type { ReactNode } from "react";
import { hostOf, type Leg, legNames, legs, totalOf, type WebhookTry } from "@/components/presets/webhook-tester-words";
import { cn } from "@/lib/utils";

const styles = `
@keyframes trip-out { from { transform: translateX(0) } to { transform: translateX(100%) } }
@keyframes trip-draw { from { scale: 0 1 } }
@keyframes trip-show { from { opacity: 0; scale: 0.6 } }
`;
const way = legs.slice(0, 4);

export interface TripProps {
  /** Leave it out while the message is on its way. */
  one?: WebhookTry;
  url: string;
  /** It just came back, so the way is drawn from the start. */
  fresh: boolean;
  tone: "good" | "warning" | "bad";
  locale: string;
}

/** The way of a message to the server and back. It breaks at the place where it got stuck. */
export function Trip({ one, url, fresh, tone, locale }: TripProps) {
  const time = (value = 0) => new Intl.NumberFormat(locale, { style: "unit", unit: value < 1000 ? "millisecond" : "second", unitDisplay: "short", maximumFractionDigits: 1 }).format(value < 1000 ? value : value / 1000);
  const reached = (leg: Leg) => one !== undefined && one.times[leg] !== undefined && one.stopped !== leg;
  const answer = one?.answer;
  const draw = (index: number) => (fresh ? { animation: `trip-draw 160ms ${index * 110}ms ease-out backwards` } : undefined);
  const show = (index: number) => (fresh ? { animation: `trip-show 260ms ${index * 110}ms cubic-bezier(0.16,1,0.3,1) backwards` } : undefined);
  return (
    <div className="[&_*]:motion-reduce:[animation:none!important]">
      <style href="webhook-trip" precedence="default">
        {styles}
      </style>
      <div className="flex items-stretch gap-3">
        <Post label="You" path="M4 12 20 4l-4 16-4.5-6.5zM11.5 13.5 20 4" />
        <div className="relative min-w-0 flex-1 pt-1">
          {/* Out */}
          <ol className="flex gap-1">
            {way.map((leg, index) => {
              const done = reached(leg);
              const broken = one?.stopped === leg;
              return (
                <li key={leg} className="relative min-w-0 flex-1">
                  <p className={cn("pb-1.5 text-center text-sm/5 @max-md:sr-only", broken ? "font-medium text-destructive" : done ? "font-medium text-foreground" : "text-muted-foreground")}>
                    {legNames[leg]}
                    <span className="block h-5 font-normal text-foreground tabular-nums">{done ? time(one?.times[leg]) : broken && <span className="sr-only">It stopped here</span>}</span>
                  </p>
                  <span aria-hidden="true" className="relative block h-1.5 overflow-hidden rounded-full bg-secondary">
                    {(done || broken) && <span style={draw(index)} className={cn("absolute inset-y-0 start-0 origin-left rounded-full", broken ? "w-1/2 bg-destructive" : "w-full bg-chart-1")} />}
                  </span>
                  {leg === "send" && done && <Tip style={show(4)} className="-end-3 -bottom-0.5 text-chart-1" />}
                  {broken && (
                    <Mark style={show(index + 1)} className="absolute bottom-[-7px] left-1/2 size-5 -translate-x-1/2 bg-destructive text-background">
                      <path d="M8 8l8 8M16 8l-8 8" />
                    </Mark>
                  )}
                </li>
              );
            })}
          </ol>
          {/* Back */}
          <div className="relative mt-5 mb-2.5 h-1.5">
            <span aria-hidden="true" className="absolute inset-0 overflow-hidden rounded-full bg-secondary">
              {answer && <span style={draw(6)} className={cn("absolute inset-0 origin-right rounded-full", tone === "good" ? "bg-success" : tone === "warning" ? "bg-warning" : "bg-destructive")} />}
            </span>
            {answer && <Tip style={show(7)} className={cn("-start-3 -top-0.5 rotate-180", tone === "good" ? "text-success" : tone === "warning" ? "text-warning" : "text-destructive")} />}
            {(answer || one?.stopped === "wait") && (
              <span style={show(7)} className={cn("absolute top-1/2 left-1/2 -translate-1/2 rounded-full px-3 py-0.5 text-sm font-semibold whitespace-nowrap tabular-nums ring-4 ring-card", tone === "good" ? "bg-green-soft text-green-ink" : tone === "warning" ? "bg-yellow-soft text-yellow-ink" : "bg-red-soft text-red-ink")}>
                {answer ? answer.code : "No answer"}
              </span>
            )}
          </div>
          {!one && (
            <span aria-hidden="true" className="absolute inset-x-1 top-[calc(0.25rem+2.875rem)] motion-safe:animate-[trip-out_900ms_ease-in-out_infinite] motion-reduce:text-center @max-md:top-1">
              <span className="-ms-1.5 inline-block size-3.5 -translate-y-[7px] rounded-full bg-foreground ring-4 ring-card motion-reduce:animate-pulse" />
            </span>
          )}
        </div>
        <Post
          label={hostOf(url).split(".")[0]}
          title={hostOf(url)}
          path="M4 4h16v7H4zM4 13h16v7H4zM7.5 7.5h.01M7.5 16.5h.01"
          tone={answer ? (tone === "good" ? "bg-green-soft text-green-ink" : tone === "warning" ? "bg-yellow-soft text-yellow-ink" : "bg-red-soft text-red-ink") : undefined}
        />
      </div>
      {/* On a phone there is no room for the names above the lines. */}
      <ul aria-hidden="true" className="mx-auto mt-4 grid max-w-60 gap-y-1 text-xs @md:hidden">
        {way.map((leg) => (
          <li key={leg} className="flex justify-between gap-4">
            <span className={cn(one?.stopped === leg ? "font-medium text-destructive" : !reached(leg) && "text-muted-foreground")}>{legNames[leg]}</span>
            <span className="text-muted-foreground tabular-nums">{reached(leg) ? time(one?.times[leg]) : one?.stopped === leg && "Stopped here"}</span>
          </li>
        ))}
      </ul>
      {one && one.times.wait !== undefined && (
        <p className="mt-4 text-center text-sm tabular-nums">
          {time(totalOf(one))} in all, and {time(one.times.wait)} of it {answer ? "in their program" : "we waited"}
        </p>
      )}
    </div>
  );
}

function Post({ label, title, path, tone = "bg-secondary text-foreground" }: { label: string; title?: string; path: string; tone?: string }) {
  return (
    <div className="flex w-13 shrink-0 flex-col items-center justify-center gap-1.5 @md:w-18">
      <span className={cn("grid size-11 place-items-center rounded-xl transition-colors delay-300 duration-300 motion-reduce:transition-none @md:size-14", tone)}>
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="size-5 @md:size-6">
          <path d={path} />
        </svg>
      </span>
      <span title={title} className="max-w-full truncate text-xs font-medium @md:text-sm">
        {label}
      </span>
    </div>
  );
}

function Mark({ className, style, children }: { className: string; style?: React.CSSProperties; children: ReactNode }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" aria-hidden="true" style={style} className={cn("rounded-full ring-3 ring-card", className)}>
      {children}
    </svg>
  );
}

/** The end of a line, in the gap before the next post. */
function Tip({ className, style }: { className: string; style?: React.CSSProperties }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="4" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" style={style} className={cn("absolute size-2.5", className)}>
      <path d="m8 4 8 8-8 8" />
    </svg>
  );
}

/** Two tries on the same scale: how long the message was on its way, and how long their program worked. */
export function TripBar({ one, longest, locale }: { one: WebhookTry; longest: number; locale: string }) {
  const total = totalOf(one);
  const wait = one.times.wait ?? 0;
  const number = new Intl.NumberFormat(locale);
  return (
    <span className="flex min-w-0 flex-1 items-center gap-3">
      <span aria-hidden="true" className="flex h-3 min-w-0 flex-1 gap-0.5">
        <span className="rounded-full bg-chart-6" style={{ width: `${((total - wait) / longest) * 100}%` }} />
        <span className="rounded-full bg-chart-3" style={{ width: `${(wait / longest) * 100}%` }} />
      </span>
      <span className="w-20 shrink-0 text-end tabular-nums">{number.format(total)} ms</span>
    </span>
  );
}
