"use client";

import { type PointerEvent, type ReactNode, useId } from "react";
import { Checkbox } from "@/components/presets/checkbox";
import { cn } from "@/lib/utils";

export const ways = [
  { id: "email", name: "Email" },
  { id: "phone", name: "Phone" },
  { id: "app", name: "App" },
] as const;

export type Way = (typeof ways)[number]["id"];

/** One message by one way, on or off. */
export interface Choice {
  id: string;
  way: Way;
  on: boolean;
}

interface MessageRowProps {
  id: string;
  name: string;
  description?: ReactNode;
  /** The place in the list. During a pause the boxes go out one row after the other. */
  row: number;
  /** Ways that cannot be used yet. */
  closed: Way[];
  always?: Way[];
  isOn: (way: Way) => boolean;
  isMixed?: (way: Way) => boolean;
  onChoose: (choice: Choice) => void;
  onPress?: (event: PointerEvent, choice: Choice) => void;
  onEnter?: (event: PointerEvent, choice: Choice) => void;
  className?: string;
}

export function MessageRow({ id, name, description, row, closed, always = [], isOn, isMixed, onChoose, onPress, onEnter, className }: MessageRowProps) {
  const label = useId();
  return (
    <div role="group" aria-labelledby={label} className={cn("flex flex-col gap-3 px-4 py-3.5 @lg:flex-row @lg:items-center @lg:gap-6 @lg:px-5", className)}>
      <div className="min-w-0 flex-1">
        <p id={label} className="font-medium wrap-anywhere">
          {name}
        </p>
        {description && <p className="text-pretty wrap-anywhere text-muted-foreground">{description}</p>}
      </div>
      {/* Three buttons with words on a phone, three columns where there is room. */}
      <div className="flex gap-1.5 @lg:-my-3.5 @lg:gap-0 @lg:self-stretch">
        {ways.map((way) => {
          const on = isOn(way.id);
          const fixed = always.includes(way.id);
          const off = closed.includes(way.id);
          const choice = { id, way: way.id, on: !on };
          return (
            <label
              key={way.id}
              onPointerDown={fixed || off ? undefined : (event) => onPress?.(event, choice)}
              onPointerEnter={fixed || off ? undefined : (event) => onEnter?.(event, choice)}
              className={cn(
                "flex min-h-9 flex-1 cursor-pointer items-center justify-center gap-2 rounded-(--radius-button) bg-muted px-1.5 whitespace-nowrap transition-colors select-none",
                "@lg:w-20 @lg:flex-none @lg:rounded-none @lg:bg-transparent @lg:hover:bg-accent/60",
                (fixed || off) && "cursor-default @lg:hover:bg-transparent",
                off && "text-muted-foreground",
              )}
            >
              <Checkbox
                checked={on && !off}
                indeterminate={!off && isMixed?.(way.id)}
                disabled={off}
                readOnly={fixed}
                onCheckedChange={(next) => onChoose({ ...choice, on: next })}
                style={{ transitionDelay: `${Math.min(row, 12) * 25}ms` }}
                className={cn(
                  "duration-200 motion-reduce:transition-none",
                  // Gray, so it does not look like a box that can be cleared.
                  fixed && "cursor-default data-checked:border-transparent data-checked:bg-chosen data-checked:text-muted-foreground",
                  // Only what still arrives stays filled during a pause.
                  !fixed &&
                    "group-data-paused/settings:border-muted-foreground/60 group-data-paused/settings:data-checked:bg-transparent group-data-paused/settings:data-checked:text-muted-foreground group-data-paused/settings:data-indeterminate:bg-transparent group-data-paused/settings:data-indeterminate:text-muted-foreground",
                )}
              />
              <span className="text-xs @lg:sr-only">{way.name}</span>
            </label>
          );
        })}
      </div>
    </div>
  );
}
