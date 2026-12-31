"use client";

import type { ReactNode } from "react";
import { Checkbox } from "@/components/presets/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger } from "@/components/presets/select";
import { cn } from "@/lib/utils";

export const stages = [
  { id: "drawing", title: "Drawing" },
  { id: "checking", title: "Checking" },
  { id: "printing", title: "Printing" },
  { id: "ready", title: "Ready" },
] as const;
export type Stage = (typeof stages)[number]["id"];

export interface Poster {
  id: string;
  title: string;
  customer: string;
  note: string;
  size: "A3" | "A2" | "A1";
  copies: number;
  /** A date without a time, such as 2026-04-03. */
  due: string;
  stage: Stage;
  /** Shown 3 wide and 4 high, such as an img with an empty alt. The title says what it is. */
  picture?: ReactNode;
}

export type SortBy = "due" | "title" | "copies";
export interface PosterSort {
  by: SortBy;
  isDown: boolean;
}

/** What every layout gets. So each one shows the same items, chosen or not, in the same order. */
export interface LayoutViewProps {
  posters: Poster[];
  chosen: string[];
  onChoose: (id: string, isRange: boolean) => void;
  onStage: (ids: string[], stage: Stage) => void;
  hrefOf: (poster: Poster) => string;
  sort: PosterSort;
  onSort: (by: SortBy) => void;
}
export type PosterPartsProps = Pick<LayoutViewProps, "onChoose" | "onStage" | "hrefOf"> & { poster: Poster; isChosen: boolean };

const days = new Intl.DateTimeFormat("en-US", { month: "short", day: "numeric", timeZone: "UTC" });
export const day = (date: string) => days.format(new Date(date));
export const number = (value: number) => value.toLocaleString("en-US");

const tints: Record<Stage, string> = {
  drawing: "bg-secondary text-foreground",
  checking: "bg-yellow-soft text-yellow-ink",
  printing: "bg-blue-soft text-blue-ink",
  ready: "bg-green-soft text-green-ink",
};

/** A circle that fills up, so the stage is not only a color. */
export function StageMark({ stage, className }: { stage: Stage; className?: string }) {
  const part = stages.findIndex(({ id }) => id === stage) / (stages.length - 1);
  return (
    <svg viewBox="0 0 16 16" fill="none" stroke="currentColor" aria-hidden="true" className={cn("size-3.5 shrink-0 -rotate-90", className)}>
      <circle cx="8" cy="8" r="6.75" strokeWidth="1.5" />
      <circle cx="8" cy="8" r="2.5" strokeWidth="5" pathLength="1" strokeDasharray={`${part} 1`} className="transition-[stroke-dasharray] duration-300 motion-reduce:transition-none" />
    </svg>
  );
}

export function StageSelect({ poster, onStage, isSmall }: Pick<PosterPartsProps, "poster" | "onStage"> & { isSmall?: boolean }) {
  const { id, title, stage } = poster;
  const name = stages.find((one) => one.id === stage)!.title;
  return (
    <span data-part="stage" className="relative inline-flex shrink-0">
      <Select value={stage} onValueChange={(next) => next && next !== stage && onStage([id], next)}>
        <SelectTrigger
          data-stage=""
          aria-label={`Stage of ${title}: ${name}`}
          className={cn(
            "h-6 w-auto gap-1.5 rounded-full border-transparent px-2 text-xs font-medium sm:text-xs [&>:last-child]:hidden pointer-coarse:after:absolute pointer-coarse:after:-inset-2.5",
            // Very small phones show the sign only, so the names have room.
            "@max-xs:size-6 @max-xs:justify-center @max-xs:px-0",
            tints[stage],
            isSmall && "@max-lg:size-6 @max-lg:justify-center @max-lg:px-0",
          )}
        >
          <StageMark stage={stage} />
          <span className={cn("@max-xs:hidden", isSmall && "@max-lg:hidden")}>{name}</span>
        </SelectTrigger>
        <SelectContent className="min-w-36">
          <StageItems />
        </SelectContent>
      </Select>
    </span>
  );
}

export const StageItems = () =>
  stages.map(({ id, title }) => (
    <SelectItem key={id} value={id} className="pointer-coarse:min-h-11 [&>:first-child]:flex [&>:first-child]:items-center [&>:first-child]:gap-2">
      <StageMark stage={id} className="text-muted-foreground" />
      {title}
    </SelectItem>
  ));

export function PickBox({ poster, isChosen, onChoose, className }: Pick<PosterPartsProps, "poster" | "isChosen" | "onChoose"> & { className?: string }) {
  return (
    <span data-part="pick" className={cn("relative inline-flex shrink-0", className)}>
      <Checkbox checked={isChosen} onCheckedChange={(_, { event }) => onChoose(poster.id, "shiftKey" in event && Boolean(event.shiftKey))} aria-label={`Choose ${poster.title}`} className="pointer-coarse:after:-inset-3" />
    </span>
  );
}

export function PosterPicture({ poster, className }: Pick<PosterPartsProps, "poster"> & { className?: string }) {
  return (
    <span data-part="picture" aria-hidden="true" className={cn("block aspect-3/4 shrink-0 overflow-hidden rounded-xs bg-secondary ring-1 ring-foreground/10 *:block *:size-full *:object-cover", className)}>
      {poster.picture}
    </span>
  );
}

export function Title({ poster, hrefOf, className }: Pick<PosterPartsProps, "poster" | "hrefOf"> & { className?: string }) {
  return (
    <a data-part="title" href={hrefOf(poster)} className={cn("block truncate rounded-xs font-medium outline-ring underline-offset-3 hover:underline focus-visible:outline-2 focus-visible:outline-offset-2 py-0.5 pointer-coarse:-my-2.5 pointer-coarse:py-3", className)}>
      {poster.title}
    </a>
  );
}
