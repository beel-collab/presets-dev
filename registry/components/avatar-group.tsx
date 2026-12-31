"use client";

import { type ComponentProps, useEffect, useState } from "react";
import { Avatar } from "@/components/presets/avatar";
import { Popover, PopoverContent, PopoverTitle, PopoverTrigger } from "@/components/presets/popover";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/presets/tooltip";
import { cn } from "@/lib/utils";

export interface Person {
  name: string;
  /** The address of the picture. */
  src?: string;
  /** One more line in the list, such as a job or an email. */
  note?: string;
  /** Adds a dot and "Here now" in the list. */
  here?: boolean;
  /** Needed only when two people can have the same name. */
  id?: string;
}

export interface AvatarGroupProps extends Omit<ComponentProps<"button">, "children"> {
  /** What these people are, such as "Project members". It is the title of the list. */
  label: string;
  people: Person[];
  /** How many to show before the number. */
  max?: number;
  size?: "sm" | "default" | "lg";
}

const pixels = { sm: 28, default: 36, lg: 48 };
const more = "+more";
const keyOf = ({ id, name }: Person) => id ?? name;

interface Place {
  key: string;
  /** Empty for the number at the end. */
  person?: Person;
  isNew?: boolean;
  isLeaving?: boolean;
}

/** The new row, with the people who just left still in their old place, so they can fade out there. */
function mergePlaces(old: Place[], now: Place[]) {
  const next: Place[] = now.map((place) => {
    const known = old.find(({ key }) => key === place.key);
    return known ? { ...known, isLeaving: false } : { ...place, isNew: true };
  });
  old.forEach((place, index) => {
    if (now.some(({ key }) => key === place.key)) return;
    const after = index === 0 ? 0 : next.findIndex(({ key }) => key === old[index - 1].key) + 1;
    next.splice(after, 0, { ...place, isLeaving: true });
  });
  return next;
}

/** A round hole in a mask. Real holes, not rings in the background color, so the group fits on any background. */
const hole = (x: number, y: number, radius: number) =>
  `radial-gradient(circle at ${x}px ${y}px, transparent ${radius}px, black ${radius + 0.5}px)`;

export function AvatarGroup({ label, people, max = 4, size = "default", className, ...props }: AvatarGroupProps) {
  // A "+1" takes as much room as the person, so it shows the person.
  const shown = people.length > max + 1 ? people.slice(0, max) : people;
  const hidden = people.length - shown.length;
  const now: Place[] = [...shown.map((person) => ({ key: keyOf(person), person })), ...(hidden ? [{ key: more }] : [])];

  const [places, setPlaces] = useState(now);
  const staying = places.filter(({ isLeaving }) => !isLeaving);
  if (staying.length !== now.length || staying.some(({ key }, index) => key !== now[index].key)) {
    setPlaces(mergePlaces(places, now));
  }
  const isLeaving = places.length > staying.length;
  useEffect(() => {
    if (!isLeaving) return;
    const timer = setTimeout(() => setPlaces((old) => old.filter((place) => !place.isLeaving)), 300);
    return () => clearTimeout(timer);
  }, [isLeaving, places]);

  if (people.length === 0) return null;

  const width = pixels[size];
  const overlap = width / 5;
  // Whole pixels, so the dots stay round. They sit inside their own circle, left of where the next one starts.
  const dot = Math.round(width * 0.12) * 2;
  const across = Math.round(width * 0.73);
  const down = Math.round(width * 0.81);
  const names = shown.map(({ name }) => name).join(", ");
  const here = people.filter((person) => person.here);

  return (
    <Popover>
      <PopoverTrigger
        data-slot="avatar-group"
        className={cn(
          "relative inline-flex shrink-0 cursor-pointer rounded-full outline-ring focus-visible:outline-2 focus-visible:outline-offset-3",
          className,
        )}
        style={{ paddingRight: overlap }}
        {...props}
      >
        <span className="sr-only">{`${label}: ${names}${hidden ? ` and ${hidden} more` : ""}. Show the list.`}</span>
        <TooltipProvider delay={200}>
          {places.map((place, index) => {
            const person = people.find((person) => keyOf(person) === place.key) ?? place.person;
            const before = places.slice(0, index).findLast(({ isLeaving }) => !isLeaving);
            const holes = [
              ...(before ? [hole(overlap - width / 2, width / 2, width / 2 + 2)] : []),
              ...(person?.here && place.key !== more ? [hole(across, down, dot / 2 + 2)] : []),
            ];
            // Letters move to the middle of the part that shows.
            const middle = before && !person?.src ? { paddingLeft: overlap * 0.8 } : undefined;
            const mask = { maskImage: holes.join(", ") || undefined, maskComposite: "intersect" };
            return (
              <span
                key={place.key}
                aria-hidden="true"
                className={cn(
                  "relative flex transition-[width,opacity,scale] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none",
                  place.isNew && "starting:w-0! starting:scale-50 starting:opacity-0",
                  place.isLeaving && "w-0! scale-50 opacity-0 motion-reduce:hidden",
                )}
                // The number may be wider than a circle, so its place grows with it.
                style={place.key === more ? { marginRight: -overlap } : { width: width - overlap }}
              >
                {place.key === more ? (
                  <span
                    className="inline-flex shrink-0 items-center justify-center rounded-full bg-secondary px-1 text-xs font-medium text-secondary-foreground tabular-nums"
                    style={{ minWidth: width, height: width, ...middle, ...mask }}
                  >
                    +{hidden}
                  </span>
                ) : (
                  person && (
                    <Tooltip>
                      <TooltipTrigger render={<span />} className="relative shrink-0">
                        <Avatar name={person.name} src={person.src} size={size} style={{ ...middle, ...mask }} />
                        <span
                          className={cn(
                            "absolute rounded-full bg-success transition-[scale] duration-200 motion-reduce:transition-none",
                            !person.here && "scale-0",
                          )}
                          style={{ width: dot, height: dot, left: across - dot / 2, top: down - dot / 2 }}
                        />
                      </TooltipTrigger>
                      <TooltipContent>{person.name}</TooltipContent>
                    </Tooltip>
                  )
                )}
              </span>
            );
          })}
        </TooltipProvider>
      </PopoverTrigger>
      <PopoverContent align="end" className="p-0">
        <div className="sticky top-0 z-1 flex items-baseline justify-between gap-4 border-b bg-popover px-4 py-3">
          <PopoverTitle>{label}</PopoverTitle>
          <span className="shrink-0 text-xs text-muted-foreground tabular-nums">
            {here.length ? `${here.length} of ${people.length} here` : people.length}
          </span>
        </div>
        <ul className="p-2">
          {[...here, ...people.filter((person) => !person.here)].map((person) => (
            <li key={keyOf(person)} className="flex min-h-10 items-center gap-3 px-2 py-1.5">
              <span aria-hidden="true" className="flex">
                <Avatar name={person.name} src={person.src} size="sm" />
              </span>
              <span className="min-w-0 flex-1 leading-tight">
                <span className="block truncate">{person.name}</span>
                {person.note && <span className="mt-0.5 block truncate text-xs text-muted-foreground">{person.note}</span>}
              </span>
              {person.here && (
                <span className="flex shrink-0 items-center gap-1.5 text-xs text-muted-foreground">
                  <span aria-hidden="true" className="size-2 rounded-full bg-success" />
                  Here now
                </span>
              )}
            </li>
          ))}
        </ul>
      </PopoverContent>
    </Popover>
  );
}
