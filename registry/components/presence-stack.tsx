"use client";

import { type ComponentProps, useEffect, useState } from "react";
import { Avatar } from "@/components/presets/avatar";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/presets/tooltip";
import { cn } from "@/lib/utils";

export interface PresentPerson {
  name: string;
  /** The address of the picture. */
  src?: string;
  /** Still here, but not looking, such as in another tab. */
  away?: boolean;
  /** Needed only when two people can have the same name. */
  id?: string;
}

export interface PresenceStackProps extends Omit<ComponentProps<"div">, "children"> {
  /** Only the people who are here now, away or not. Take people out when they leave. */
  people: PresentPerson[];
  /** How many faces show before the number. */
  max?: number;
  size?: "sm" | "default" | "lg";
  /** Hides the words next to the faces. */
  hideText?: boolean;
}

const pixels = { sm: 28, default: 36, lg: 48 };
const keyOf = ({ id, name }: PresentPerson) => id ?? name;
const without = (some: PresentPerson[], others: PresentPerson[]) => some.filter((one) => !others.some((other) => keyOf(other) === keyOf(one)));
const nameThem = (people: PresentPerson[]) => (people.length > 1 ? `${people.length} people` : people[0].name);

/** Room for the signs, which stand a little outside the faces. A mask would cut them off. */
const edge = 2;

/** A round hole in a mask, so the faces overlap on any background. */
const hole = (x: number, y: number, radius: number) => `radial-gradient(circle at ${x + edge}px ${y + edge}px, transparent ${radius}px, black ${radius + 0.5}px)`;

/** The faces of the people who are here now. They slide in and out, and the words say who came and who left. */
export function PresenceStack({ people, max = 5, size = "default", hideText = false, className, ...props }: PresenceStackProps) {
  const [before, setBefore] = useState(people);
  // People who left stay for a moment, so they can slide out from their place.
  const [leaving, setLeaving] = useState<{ person: PresentPerson; index: number }[]>([]);
  const [news, setNews] = useState("");

  if (before !== people) {
    setBefore(people);
    const came = without(people, before);
    const left = without(before, people);
    if (came.length || left.length) {
      setLeaving([...leaving.filter(({ person }) => without([person], people).length), ...left.map((person) => ({ person, index: before.indexOf(person) }))]);
      setNews(came.length ? `${nameThem(came)} joined` : `${nameThem(left)} left`);
    }
  }
  useEffect(() => {
    if (!news) return;
    const timers = [setTimeout(() => setLeaving([]), 300), setTimeout(() => setNews(""), 2500)];
    return () => timers.forEach(clearTimeout);
  }, [news, before]);

  // A "+1" takes as much room as the person, so it shows the person.
  const shown = people.length > max + 1 ? people.slice(0, max) : people;
  const faces = shown.map((person) => ({ person, isLeaving: false }));
  for (const { person, index } of leaving) if (index < max) faces.splice(index, 0, { person, isLeaving: true });
  const hidden = people.slice(shown.length);
  const away = people.filter((person) => person.away).length;
  const here = people.length - away;
  const summary = [here && `${here} here`, away && `${away} away`].filter(Boolean).join(", ") || "Nobody is here";

  const width = pixels[size];
  const overlap = width / 5;
  const step = width - overlap;
  const last = hole(-step + width / 2, width / 2, width / 2 + 2);
  const mask = { padding: edge, margin: -edge, maskImage: last };
  // Letters move to the middle of the part that shows.
  const middle = { paddingLeft: overlap * 0.8 };

  return (
    <div data-slot="presence-stack" className={cn("flex min-w-0 items-center gap-2.5 text-sm", className)} {...props}>
      <TooltipProvider delay={200}>
        {people.length + leaving.length > 0 && (
          <ul dir="ltr" aria-label="Here now" className="flex shrink-0" style={{ height: width, paddingRight: overlap }}>
            {faces.map(({ person, isLeaving }, index) => (
              <li
                key={keyOf(person)}
                aria-hidden={isLeaving || undefined}
                style={{ width: step }}
                className={cn(
                  "flex transition-[width,opacity,scale] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none starting:w-0! starting:scale-50 starting:opacity-0",
                  isLeaving && "w-0! scale-50 opacity-0 motion-reduce:hidden",
                )}
              >
                <Tooltip>
                  <TooltipTrigger render={<span />} className={cn(
                      "flex shrink-0 [&_[data-slot=status-dot]]:top-[69%] [&_[data-slot=status-dot]]:left-[61%] [&_[data-slot=status-dot]]:size-[24%]",
                      // At this size a moon looks like a broken dot, so it is a whole yellow one.
                      person.away && "[&_[data-slot=status-dot]]:rounded-full [&_[data-slot=status-dot]]:bg-warning",
                    )} style={index > 0 ? mask : undefined}>
                    <Avatar name={person.name} src={person.src} size={size} status={person.away ? "away" : "online"} style={index > 0 && !person.src ? middle : undefined} className={cn("mask-[radial-gradient(17%_17%_at_73%_81%,transparent_96%,black)] transition-[filter] duration-300 motion-reduce:transition-none", person.away && "grayscale")} />
                  </TooltipTrigger>
                  <TooltipContent>{person.away ? `${person.name}, away` : person.name}</TooltipContent>
                </Tooltip>
              </li>
            ))}
            {hidden.length > 0 && (
              <li className="flex" style={{ marginRight: -overlap }}>
                <span aria-hidden="true" style={mask}>
                  <span className="grid place-items-center rounded-full bg-secondary px-1 text-xs font-medium text-secondary-foreground tabular-nums" style={{ minWidth: width, height: width, ...middle }}>
                    +{hidden.length}
                  </span>
                </span>
                <span className="sr-only">{`${hidden.length} more: ${hidden.map(({ name }) => name).join(", ")}`}</span>
              </li>
            )}
          </ul>
        )}
      </TooltipProvider>
      {!hideText && (
        <p key={news || summary} className="min-w-0 truncate text-muted-foreground tabular-nums transition-[opacity,translate] duration-250 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none starting:translate-y-1 starting:opacity-0">
          {news || summary}
        </p>
      )}
    </div>
  );
}
