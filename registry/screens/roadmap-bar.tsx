import { type FocusEventHandler, type KeyboardEventHandler, type PointerEvent, useContext } from "react";
import type { Grip } from "@/components/presets/roadmap-drag";
import { groupLooks, isLate, type Plan, type Span, writeDay, writeSpan } from "@/components/presets/roadmap-plan";
import { RoadmapContext } from "@/components/presets/roadmap-state";
import { cn } from "@/lib/utils";

/** The part that is done is strong. In a plan that should be finished, the rest is red: a deep one, also in the dark, so it stands apart from an orange or pink bar. */
export function BarFill({ plan }: { plan: Plan }) {
  const { now } = useContext(RoadmapContext);
  return (
    <span aria-hidden="true" className={cn("absolute inset-0 overflow-hidden rounded-[inherit]", isLate(plan, now) && "bg-[oklch(from_var(--destructive)_min(l,0.52)_c_h)]")}>
      <span className={cn("absolute inset-y-0 left-0 transition-[width] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none", groupLooks[plan.group]?.done)} style={{ width: `${plan.done}%` }} />
    </span>
  );
}

export interface RoadmapBarProps {
  plan: Plan;
  span: Span;
  /** The first day of the chart. */
  origin: number;
  /** In the hand now. */
  isHeld: boolean;
  /** The day it lands on. Only while it is held. */
  target?: Span;
  /** Moves because another one pushes it. */
  isPushed: boolean;
  isTarget: boolean;
  isSelected: boolean;
  /** Tab stops at one bar. The arrow keys go to the others. */
  isTabStop: boolean;
  waitsFor: string;
  onOpen: () => void;
  onFocus: FocusEventHandler;
  onBlur: () => void;
  onHover: (isOver: boolean) => void;
  onKeyDown: KeyboardEventHandler;
  onPointerDown: (event: PointerEvent, grip: Grip) => void;
}

const handle =
  "absolute inset-y-0 z-1 hidden w-2.5 cursor-ew-resize touch-none pointer-fine:block after:absolute after:inset-y-1.5 after:left-1/2 after:w-0.5 after:-translate-x-1/2 after:rounded-full after:bg-foreground after:opacity-0 after:mix-blend-difference after:transition-opacity group-hover/bar:after:opacity-60";

export function RoadmapBar({ plan, span, origin, isHeld, target, isPushed, isTarget, isSelected, isTabStop, waitsFor, onOpen, onFocus, onBlur, onHover, onKeyDown, onPointerDown }: RoadmapBarProps) {
  const { now } = useContext(RoadmapContext);
  const { id, name, lead, done, isFixed } = plan;
  const dates = target ?? span;
  return (
    <div
      data-bar={id}
      onPointerEnter={() => onHover(true)}
      onPointerLeave={() => onHover(false)}
      className={cn(
        "group/bar absolute inset-y-1.5 left-0 scroll-mx-(--names) scroll-mt-16 scroll-mb-4 pointer-coarse:inset-y-1",
        // Bars glide after a drop, a key or undo. In the hand, and while the zoom changes, they are where they should be at once.
        "in-data-gliding:transition-[translate,width] in-data-gliding:duration-300 in-data-gliding:ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none",
        isHeld && "z-3",
      )}
      style={{ translate: `calc(var(--roadmap-day) * ${span.from - origin}) 0`, width: `calc(var(--roadmap-day) * ${span.to - span.from})` }}
    >
      <button
        type="button"
        data-bar-button
        tabIndex={isTabStop ? 0 : -1}
        aria-describedby="roadmap-keys"
        onClick={onOpen}
        onFocus={onFocus}
        onBlur={onBlur}
        onKeyDown={onKeyDown}
        // Firefox would press the button when Space comes up.
        onKeyUp={(event) => event.key === " " && event.preventDefault()}
        onPointerDown={(event) => onPointerDown(event, "move")}
        className={cn(
          "absolute inset-0 cursor-grab rounded-md border outline-ring transition-[box-shadow,border-color,scale] duration-200 select-none [-webkit-touch-callout:none] focus-visible:outline-2 focus-visible:outline-offset-2 active:cursor-grabbing motion-reduce:transition-none",
          groupLooks[plan.group]?.bar,
          isFixed && "border-current",
          (isSelected || isPushed || isTarget) && "border-foreground",
          isHeld && "scale-y-110 border-foreground shadow-xl motion-reduce:scale-100",
        )}
      >
        <BarFill plan={plan} />
        {isFixed && (
          <svg viewBox="0 0 16 16" className="absolute inset-0 m-auto size-3.5" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
            <path d="M3.5 7.5h9v6h-9zM5.5 7.5v-2a2.5 2.5 0 0 1 5 0v2" />
          </svg>
        )}
        <span className="sr-only">
          {name}, {writeSpan(span)}, {lead}, {done}% done{isLate(plan, now) && ", late"}
          {isFixed && ", the date stands"}
          {waitsFor && `, waits for ${waitsFor}`}
        </span>
      </button>
      <span className={cn(handle, "left-0")} onPointerDown={(event) => onPointerDown(event, "start")} />
      <span className={cn(handle, "right-0")} onPointerDown={(event) => onPointerDown(event, "end")} />
      {/* Drag this dot to another bar, so that one waits for this one. */}
      <span
        title="Drag to a plan that has to wait for this one"
        onPointerDown={(event) => onPointerDown(event, "link")}
        className={cn("absolute inset-y-0 left-full z-2 hidden w-5 cursor-crosshair touch-none place-items-center opacity-0 transition-opacity pointer-fine:grid", !isHeld && !isPushed && "group-hover/bar:opacity-100")}
      >
        <span className="size-2 rounded-full border-[1.5px] border-foreground bg-background" />
      </span>
      {(isHeld || isPushed) && (
        <span aria-hidden="true" className="pointer-events-none text-xs font-medium whitespace-nowrap tabular-nums">
          <span className="absolute inset-y-0 right-full mr-2 flex items-center rounded-sm bg-background px-1">{writeDay(Math.round(dates.from))}</span>
          <span className="absolute inset-y-0 left-full ml-2 flex items-center rounded-sm bg-background px-1">{writeDay(Math.round(dates.to) - 1)}</span>
        </span>
      )}
    </div>
  );
}
