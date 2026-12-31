"use client";

import { type KeyboardEvent, type PointerEvent, useRef } from "react";
import { Avatar } from "@/components/presets/avatar";
import { Button } from "@/components/presets/button";
import { canCome, clockChange, type Fit, fitAt, hourMarks, type Kind, type MeetingDay, type MeetingPerson, piecesOf } from "@/components/presets/meeting-finder-times";
import { changeWords, kindNames, type meetingWriter } from "@/components/presets/meeting-finder-words";
import { getZoneCity } from "@/components/presets/date-time-picker-zone";
import { cn } from "@/lib/utils";

interface Range {
  start: number;
  end: number;
}

const stripes = "bg-[repeating-linear-gradient(-45deg,color-mix(in_oklab,var(--foreground)_16%,transparent)_0_1.5px,transparent_1.5px_6px)]";
const looks: Record<Kind, string> = {
  free: "bg-[color-mix(in_oklab,var(--success)_48%,var(--card))]",
  unknown: "bg-blue-soft",
  early: "bg-[color-mix(in_oklab,var(--warning)_55%,var(--card))]",
  late: "bg-[color-mix(in_oklab,var(--warning)_55%,var(--card))]",
  night: "bg-muted",
  off: "bg-muted",
  busy: cn("bg-secondary", stripes),
};
const chips: Record<Kind, string> = {
  free: "text-green-ink",
  unknown: "text-blue-ink",
  early: "text-yellow-ink",
  late: "text-yellow-ink",
  night: "text-red-ink",
  off: "text-red-ink",
  busy: "text-red-ink",
};
const at = (index: number, { start, end }: Range) => `${((index - start) / (end - start)) * 100}%`;
const ease = "duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none";

/** When the people who must come can meet on one day: green in their working hours, yellow when it is early or late for one of them. */
export function FitLane({ day, range, people, className }: { day: MeetingDay; range: Range; people: MeetingPerson[]; className?: string }) {
  const values = day.starts.slice(range.start, range.end).map((_, index) => {
    const fit = fitAt(day, range.start + index, 15, people);
    return !fit?.works ? "no" : fit.verdicts.every(({ person, kind }) => person.mayCome || kind === "free" || kind === "unknown") ? "all" : "some";
  });
  return (
    <span aria-hidden="true" className={cn("relative block overflow-hidden rounded-full bg-[color-mix(in_oklab,var(--muted-foreground)_18%,transparent)]", className)}>
      {piecesOf(values).map(({ value, at: index, length }) =>
        value === "no" ? null : (
          <span key={index} className={cn("absolute inset-y-0", looks[value === "all" ? "free" : "early"])} style={{ left: at(range.start + index, range), width: `${(length / values.length) * 100}%` }} />
        ),
      )}
    </span>
  );
}

export interface MeetingPictureProps {
  day: MeetingDay;
  range: Range;
  people: MeetingPerson[];
  fit: Fit;
  /** Nobody can move it now. */
  locked: boolean;
  booked: boolean;
  write: ReturnType<typeof meetingWriter>;
  reason: string;
  onMove: (start: number) => void;
  onMayCome: (id: string, mayCome: boolean) => void;
  timeZone: string;
  locale: string;
}

const columns = "@2xl:grid @2xl:grid-cols-[16.5rem_minmax(0,1fr)] @2xl:gap-x-4";

/** One line for each person, drawn on the same moments. */
export function MeetingPicture({ day, range, people, fit, locked, booked, write, reason, onMove, onMayCome, timeZone, locale }: MeetingPictureProps) {
  const grabbed = useRef<number>(null);
  const start = day.starts.indexOf(fit.start);
  const length = Math.round((fit.end - fit.start) / 900_000);
  const last = Math.max(range.start, Math.min(range.end, day.starts.length) - length);
  const band = { left: at(start, range), width: `${(length / (range.end - range.start)) * 100}%` };
  const changes = [...new Set(people.map((person) => person.timeZone))].flatMap((zone) => {
    const change = zone !== timeZone && clockChange(day.date, zone, timeZone);
    return change ? changeWords(zone, change, locale) : [];
  });

  const hours = hourMarks(day.starts.slice(range.start, range.end), timeZone, range.end - range.start > 64 ? 6 : 3);

  function moveTo(index: number) {
    const next = Math.min(Math.max(index, range.start), last);
    if (next !== start && !locked) onMove(day.starts[next]);
  }
  /** Which quarter of an hour is under the pointer. All lines are equally wide. */
  function quarterAt(event: PointerEvent<HTMLElement>, strip: Element) {
    const { left, width } = strip.getBoundingClientRect();
    return range.start + ((event.clientX - left) / width) * (range.end - range.start);
  }
  function grab(event: PointerEvent<HTMLDivElement>) {
    const strip = (event.target as Element).closest("[data-strip]");
    if (!strip || event.button !== 0 || locked) return;
    const pointed = quarterAt(event, strip);
    // Pressing beside the meeting brings its middle there. Pressing on it keeps it under the pointer.
    grabbed.current = pointed >= start && pointed <= start + length ? pointed - start : length / 2;
    event.currentTarget.setPointerCapture(event.pointerId);
    moveTo(Math.round(pointed - grabbed.current));
  }
  function drag(event: PointerEvent<HTMLDivElement>) {
    if (grabbed.current === null) return;
    moveTo(Math.round(quarterAt(event, event.currentTarget.querySelector("[data-strip]")!) - grabbed.current));
  }
  function handleKeyDown(event: KeyboardEvent) {
    const steps: Record<string, number> = { ArrowRight: 1, ArrowUp: 1, ArrowLeft: -1, ArrowDown: -1, PageUp: 4, PageDown: -4 };
    if (event.key === "Home") moveTo(range.start);
    else if (event.key === "End") moveTo(last);
    else if (steps[event.key]) moveTo(start + steps[event.key]);
    else return;
    event.preventDefault();
  }

  return (
    <div className="px-4 pt-5 pb-5 @2xl:px-5">
      <div
        onPointerDown={grab}
        onPointerMove={drag}
        onPointerUp={() => (grabbed.current = null)}
        onPointerCancel={() => (grabbed.current = null)}
        className="select-none"
      >
        {/* In a narrow place the hours stay in view, because each person takes two lines. */}
        <div className={cn(columns, "pb-2 @max-2xl:sticky @max-2xl:top-(--header-height,0px) @max-2xl:z-10 @max-2xl:-mx-4 @max-2xl:bg-card @max-2xl:px-4 @max-2xl:pt-2")}>
          <span />
          <div data-strip className={cn("relative touch-pan-y pt-9", !locked && "cursor-pointer")}>
            <div
              role="slider"
              tabIndex={0}
              aria-label="Start of the meeting"
              aria-valuemin={range.start}
              aria-valuemax={last}
              aria-valuenow={start}
              aria-valuetext={`${write.range(fit.start, fit.end)}. ${reason}`}
              aria-disabled={locked || undefined}
              onKeyDown={handleKeyDown}
              style={{ left: `clamp(4.75rem, ${at(start + length / 2, range)}, calc(100% - 4.75rem))` }}
              className={cn(
                "absolute top-0 flex h-7 w-38 -translate-x-1/2 items-center justify-center rounded-full text-xs font-semibold whitespace-nowrap tabular-nums outline-ring transition-[left,background-color,color] focus-visible:outline-2 focus-visible:outline-offset-2",
                ease,
                booked ? "bg-info text-background" : "bg-foreground text-background",
                !locked && "cursor-grab active:cursor-grabbing",
              )}
            >
              {write.range(fit.start, fit.end)}
            </div>

            {/* One clock for all lines: yours. What time it is for the others stands next to their names. */}
            <div aria-hidden="true" className="relative h-5 text-xs/5 text-muted-foreground tabular-nums">
              {hours.map(({ instant, at: index }) => (
                <span key={instant} className="absolute -translate-x-1/2 whitespace-nowrap" style={{ left: at(range.start + index, range) }}>
                  {/* At the ends, the text would be cut. */}
                  {index > 2 && range.end - range.start - index > 2 && write.hourIn(instant, timeZone)}
                </span>
              ))}
            </div>
          </div>
        </div>

        <ul>
          {people.map((person, index) => {
            const { kind } = fit.verdicts[index];
            return (
              <li key={person.id} className={cn(columns, "items-center py-2")}>
                <div className="flex min-w-0 items-center gap-2.5 @max-2xl:mb-1.5">
                  <Avatar name={person.name} src={person.src} size="sm" aria-hidden="true" />
                  <div className="min-w-0 flex-1 leading-4.5">
                    <p className="truncate font-medium">{person.you ? `${person.name} (you)` : person.name}</p>
                    <p className="truncate text-xs/4.5 text-muted-foreground">
                      <span className="font-medium text-foreground tabular-nums">{write.timeIn(fit.start, person.timeZone)}</span> · <span className={cn("font-medium", chips[kind])}>{kindNames[kind]}</span> · {getZoneCity(person.timeZone)}
                    </p>
                  </div>
                  <Button
                    size="sm"
                    variant="ghost"
                    disabled={locked}
                    title={person.mayCome ? "The meeting can happen without them" : "No meeting without them"}
                    onClick={() => onMayCome(person.id, !person.mayCome)}
                    className={cn("h-7 w-18 rounded-full border px-0 text-xs pointer-coarse:h-10", person.mayCome ? "border-input text-muted-foreground" : "border-transparent bg-secondary")}
                  >
                    <span className="sr-only">{person.name}: </span>
                    {person.mayCome ? "Optional" : "Required"}
                  </Button>
                </div>
                <Strip person={person} day={day} range={range} hours={hours} write={write}>
                  <div
                    style={band}
                    className={cn(
                      "absolute -inset-y-2 border-x-2 transition-[left,width,background-color,inset,border-radius]",
                      ease,
                      booked ? "inset-y-1 grid place-items-center overflow-hidden rounded-sm border-0 bg-info text-background" : "border-foreground bg-foreground/10",
                      !canCome(kind) && (booked ? "opacity-60" : "border-dashed"),
                    )}
                  >
                    {booked && (
                      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" className="size-4 max-w-full">
                        <path d="M20 6 9 17l-5-5" />
                      </svg>
                    )}
                  </div>
                </Strip>
              </li>
            );
          })}
        </ul>
      </div>

      <div className={cn(columns, "mt-5 text-xs/5 text-muted-foreground")}>
        <span />
        <div>
          <p aria-hidden="true" className="flex flex-wrap gap-x-4 gap-y-1">
            {([["free", "Free"], ["early", "Early or late"], ["busy", "Busy"], ["night", "Not working"]] as const).map(([kind, label]) => (
              <span key={kind} className="flex items-center gap-1.5">
                <span className={cn("h-3 w-4 rounded-[4px]", looks[kind], kind === "night" && "ring ring-border")} />
                {label}
              </span>
            ))}
          </p>
          {changes.map((change) => (
            <p key={change} className="mt-2 flex items-start gap-1.5 text-pretty text-foreground">
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true" className="mt-0.75 size-3.5 shrink-0 text-info">
                <path d="M12 7v5l3 2M21 12a9 9 0 1 1-3-6.7M21 3v4.5h-4.5" />
              </svg>
              {change}.
            </p>
          ))}
        </div>
      </div>
    </div>
  );
}

function Strip({ person, day, range, hours, write, children }: { person: MeetingPerson; day: MeetingDay; range: Range; hours: ReturnType<typeof hourMarks>; write: MeetingPictureProps["write"]; children: React.ReactNode }) {
  const kinds = day.people[person.id].slice(range.start, range.end).map(({ kind }) => (kind === "late" ? "early" : kind === "off" ? "night" : kind));
  const busy = piecesOf(kinds).filter(({ value }) => value === "busy");
  return (
    <div data-strip className="relative h-9 cursor-pointer touch-pan-y">
      <p className="sr-only">{busy.length ? `Busy ${busy.map(({ at, length }) => write.range(day.starts[range.start + at], day.starts[range.start + at] + length * 900_000)).join(", ")} on your clock` : person.busy ? "Nothing in the calendar" : "The calendar is not shared"}</p>
      <div aria-hidden="true" className="absolute inset-0 overflow-hidden rounded-sm">
        {piecesOf(kinds).map(({ value, at: index, length }) => (
          <div key={index} className={cn("absolute inset-y-0", looks[value])} style={{ left: at(range.start + index, range), width: `${(length / kinds.length) * 100}%` }} />
        ))}
        {hours.map(({ instant, at: index }) => (
          <span key={instant} className="absolute inset-y-0 border-s border-foreground/10" style={{ left: at(range.start + index, range) }} />
        ))}
      </div>
      <div aria-hidden="true" className="absolute inset-0 pointer-events-none">
        {children}
      </div>
    </div>
  );
}
