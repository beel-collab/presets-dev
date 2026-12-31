"use client";

import { useState } from "react";
import { Badge } from "@/components/presets/badge";
import { Button } from "@/components/presets/button";
import { lookOf } from "@/components/presets/revenue-explorer-levels";
import type { Level, Part } from "@/components/presets/revenue-explorer-sums";
import { cn } from "@/lib/utils";

/** How many parts show before people ask for the rest. */
const few = 8;
const columns = "grid grid-cols-[minmax(0,1fr)_auto_1rem] items-center gap-x-3 @2xl:grid-cols-[10rem_minmax(0,1fr)_3rem_5.5rem_9.5rem_1rem] @2xl:gap-x-4";

interface PartListProps {
  level: Level;
  color?: number;
  compared: string;
  pointed?: string;
  onPoint: (name?: string) => void;
  onOpen?: (name: string) => void;
  write: (value: number) => string;
  writeShare: (part: Pick<Part, "share" | "now">) => string;
  locale: string;
}

/** The exact numbers of the last bar, with a line below them that adds them up. */
export function PartList({ level, color, compared, pointed, onPoint, onOpen, write, writeShare, locale }: PartListProps) {
  const [isLong, setIsLong] = useState(false);
  const shown = isLong || level.parts.length <= few + 1 ? level.parts : level.parts.slice(0, few);
  const hidden = level.parts.length - shown.length;
  const largest = Math.max(...level.parts.flatMap(({ now, before }) => [now, before])) || 1;
  const change = { locale, write, compared };

  return (
    <div className="text-sm tabular-nums">
      <div aria-hidden="true" className={cn(columns, "px-3 pb-1 text-xs text-muted-foreground @max-2xl:hidden")}>
        <span />
        <span className="flex items-center gap-1.5">
          <span className="h-3 w-0.5 rounded-full bg-foreground" />
          {compared}
        </span>
        <span className="text-right">Share</span>
        <span className="text-right">Amount</span>
        <span className="text-right">Change</span>
      </div>
      <ul onPointerLeave={() => onPoint(undefined)}>
        {shown.map((part) => {
          const look = lookOf(part.place, color);
          const canPress = onOpen && part.now > 0;
          const Tag = canPress ? "button" : "div";
          return (
            <li key={part.name}>
              <Tag
                {...(canPress && { type: "button" as const, onClick: () => onOpen(part.name) })}
                data-part={part.name}
                onPointerEnter={() => onPoint(part.name)}
                className={cn(columns, "group w-full rounded-md px-3 py-2.5 text-left outline-ring transition-colors focus-visible:outline-2 @2xl:py-2", canPress && "cursor-pointer hover:bg-accent", pointed === part.name && "bg-accent")}
              >
                <span className="flex min-w-0 items-center gap-2.5">
                  <span aria-hidden="true" className={cn("size-2.5 shrink-0 rounded-[3px]", look.className)} style={look.style} />
                  <span title={part.name} className="truncate font-medium">
                    {part.name}
                  </span>
                </span>
                <span aria-hidden="true" className="@container relative order-last col-span-full mt-2.5 h-2 rounded-full bg-muted @2xl:order-none @2xl:col-span-1 @2xl:mt-0">
                  <span className="absolute inset-0 overflow-hidden rounded-full">
                    <span
                      className={cn("block h-full rounded-full transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none", look.className)}
                      style={{ ...look.style, transform: `translateX(${(part.now / largest) * 100 - 100}%)` }}
                    />
                  </span>
                  {part.before > 0 && (
                    <span
                      className="absolute -inset-y-1 left-0 w-0.5 rounded-full bg-foreground transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none"
                      style={{ transform: `translateX(calc(${(part.before / largest) * 100}cqw - 1px))` }}
                    />
                  )}
                </span>
                <span className="text-right text-muted-foreground @max-2xl:hidden">{writeShare(part)}</span>
                <span className="text-right font-medium">{write(part.now)}</span>
                <Change {...change} now={part.now} before={part.before} className="@max-2xl:order-2 @max-2xl:col-span-2 @max-2xl:col-start-1 @max-2xl:mt-1" share={writeShare(part)} />
                <svg viewBox="0 0 24 24" className={cn("size-4 text-muted-foreground transition-transform group-hover:translate-x-0.5 motion-reduce:transition-none @max-2xl:order-1", !canPress && "invisible")} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <path d="m9 6 6 6-6 6" />
                </svg>
              </Tag>
            </li>
          );
        })}
      </ul>
      {(hidden > 0 || isLong) && (
        <Button variant="ghost" size="sm" aria-expanded={isLong} className="text-muted-foreground" onClick={() => setIsLong(!isLong)}>
          {isLong ? "Show fewer" : `Show ${hidden} more, ${write(level.parts.slice(shown.length).reduce((sum, { now }) => sum + now, 0))} together`}
        </Button>
      )}
      <div className={cn(columns, "mt-2 border-t px-3 pt-3.5 pb-1 font-semibold")}>
        <span>Total</span>
        <span className="@max-2xl:hidden" />
        <span className="text-right @max-2xl:hidden">{writeShare({ share: level.now ? 100 : 0, now: level.now })}</span>
        <span className="text-right">{write(level.now)}</span>
        <Change {...change} now={level.now} before={level.before} className="@max-2xl:order-2 @max-2xl:col-span-2 @max-2xl:col-start-1 @max-2xl:mt-1" />
      </div>
    </div>
  );
}

interface ChangeProps {
  now: number;
  before: number;
  compared: string;
  /** Goes in front on a phone, where the share has no column. */
  share?: string;
  write: (value: number) => string;
  locale: string;
  className?: string;
}

/** The difference in money and in percent. Blue is up and orange is down. The money of all parts adds up to the change of the whole. */
function Change({ now, before, compared, share, write, locale, className }: ChangeProps) {
  const difference = now - before;
  return (
    <span className={cn("flex items-center justify-between gap-2 text-sm font-normal text-muted-foreground @2xl:justify-end @2xl:text-xs", className)}>
      {share && (
        <span className="@2xl:hidden">
          {share} <span className="@max-xs:sr-only">of the total</span>
        </span>
      )}
      <span className="ml-auto flex items-center gap-2">
        {difference === 0 ? (
          "Same"
        ) : (
          <>
            <span className="sr-only">{difference > 0 ? "Up" : "Down"}</span>
            <span className="text-xs whitespace-nowrap @max-2xl:sr-only">
              {difference > 0 ? "+" : "−"}
              {write(Math.abs(difference))}
            </span>
            <ChangeBadge now={now} before={before} locale={locale} className="min-w-15 justify-center" />
          </>
        )}
        <span className="sr-only">from {compared}</span>
      </span>
    </span>
  );
}

export function ChangeBadge({ now, before, locale, className }: { now: number; before: number; locale: string; className?: string }) {
  if (before === 0) return <Badge variant="blue" className={className}>New</Badge>;
  const share = (now - before) / before;
  return (
    <Badge variant={share > 0 ? "blue" : "orange"} className={className}>
      <svg viewBox="0 0 24 24" className={cn(share < 0 && "rotate-90")} fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d="M7 17 17 7M8 7h9v9" />
      </svg>
      {new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 1 }).format(Math.abs(share))}
    </Badge>
  );
}
