import type { Ref } from "react";
import { Avatar } from "@/components/presets/avatar";
import { Button } from "@/components/presets/button";
import { bestDay, countOn, type Group, type Plan, type Press, summary } from "@/components/presets/feature-intro-days";
import { cn } from "@/lib/utils";

/** The name of a control, so the hand can find it. */
export const nameOf = (what: Press) => ("day" in what ? `${what.day[0]}-${what.day[1]}` : "must" in what ? `must-${what.must}` : "plan");

export interface Hand {
  x: number;
  y: number;
  isPressing: boolean;
  isShown: boolean;
}

export interface PickerProps {
  group: Group;
  plan: Plan;
  hand: Hand;
  /** The hand is working, so changes are not read out. */
  busy: boolean;
  onPress: (what: Press) => void;
  ref: Ref<HTMLDivElement>;
}

const columns = "grid grid-cols-[2.5rem_repeat(5,minmax(0,1fr))] items-center @lg:grid-cols-[11rem_repeat(5,minmax(0,1fr))]";

/** A small tool that really works. People can press everything in it. */
export function Picker({ group, plan, hand, busy, onPress, ref }: PickerProps) {
  const { title, people, month, days } = group;
  const best = bestDay(group, plan);
  const day = plan.planned ?? best;
  const isPlanned = plan.planned !== undefined;
  return (
    <div ref={ref} role="group" aria-label={`Try it: ${title}`} className="@container relative w-full rounded-2xl bg-card p-3 text-sm text-card-foreground shadow-xl @lg:p-6">
      <div className="flex items-center justify-between gap-3 px-1 @lg:px-0">
        <div className="min-w-0">
          <p className="text-base leading-6 font-semibold @lg:text-lg">{title}</p>
          <p className="text-muted-foreground">
            {month} {days[0].date} to {days[days.length - 1].date}
          </p>
        </div>
        <Button data-target="plan" variant={isPlanned ? "secondary" : "default"} className="h-11 px-3.5 @lg:h-10 @lg:px-4" disabled={day === undefined} focusableWhenDisabled onClick={() => onPress({ plan: true })}>
          {isPlanned ? "Undo" : day === undefined ? "No day yet" : <span>Plan <span className="@max-sm:hidden">{days[day].name}</span><span className="@sm:hidden">{days[day].short}</span></span>}
        </Button>
      </div>

      <div className="relative mt-4 @lg:mt-5">
        {/* It glides to the best day. */}
        <div aria-hidden="true" className="absolute inset-y-0 right-0 left-10 @lg:left-44">
          <div
            style={{ width: `${100 / days.length}%`, translate: `${(day ?? 0) * 100}% 0` }}
            className={cn(
              "h-full rounded-xl bg-yellow-soft transition-[translate,opacity,box-shadow] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none",
              day === undefined && "opacity-0",
              isPlanned && "ring-2 ring-yellow-ink",
            )}
          />
        </div>
        <div className={cn(columns, "relative text-center")}>
          <span />
          {days.map(({ short, name, date }, index) => (
            <span key={name} className={cn("py-2 text-xs leading-4 transition-colors duration-300", index === day ? "text-yellow-ink" : "text-muted-foreground")}>
              <span aria-hidden="true">{short}</span>
              <span className="sr-only">{name}</span>
              <span className="block text-base leading-5 font-semibold">{date}</span>
            </span>
          ))}
        </div>
        {people.map(({ id, name }) => {
          const isMust = plan.must.includes(id);
          const isOpen = plan.open.includes(id);
          return (
            <div key={id} role="group" aria-label={name} className={cn(columns, "relative")}>
              <button
                type="button"
                data-target={`must-${id}`}
                aria-pressed={isMust}
                onClick={() => onPress({ must: id })}
                className="group/must relative flex h-12 min-w-0 cursor-pointer items-center gap-2.5 rounded-lg text-left outline-ring transition-colors focus-visible:outline-2 @lg:mr-2 @lg:h-11 @lg:px-1.5 @lg:hover:bg-accent"
              >
                <span className="sr-only">
                  {name} has to be there{isOpen && ", no answer yet"}
                </span>
                <span aria-hidden="true" className="relative">
                  <Avatar name={name} size="sm" className={cn("transition-shadow @max-lg:size-8", isMust && "ring-2 ring-primary ring-offset-2 ring-offset-card")} />

                </span>
                <span aria-hidden="true" className="min-w-0 @max-lg:hidden">
                  <span className="block truncate leading-4.5 font-medium">{name}</span>
                  {(isMust || isOpen) && <span className="block truncate text-xs leading-4 text-muted-foreground">{isMust ? "Has to be there" : "No answer yet"}</span>}
                </span>
                <Star isOn={isMust} className="ml-auto @max-lg:hidden" />
              </button>
              {days.map((one, index) => {
                const can = plan.can[id][index];
                return (
                  <button
                    key={one.name}
                    type="button"
                    data-target={`${id}-${index}`}
                    aria-pressed={can}
                    aria-label={`${name} can come on ${one.name}`}
                    onClick={() => onPress({ day: [id, index] })}
                    className="group/day flex h-12 cursor-pointer items-center justify-center rounded-lg outline-ring focus-visible:outline-2 focus-visible:-outline-offset-2 @lg:h-11"
                  >
                    <span
                      className={cn(
                        "grid h-9 w-[calc(100%-0.375rem)] place-items-center rounded-lg transition-[background-color,scale] duration-200 group-active/day:scale-90 motion-reduce:transition-none @lg:w-[calc(100%-0.75rem)]",
                        can ? "bg-green-soft text-green-ink" : "bg-foreground/5 text-transparent group-hover/day:bg-foreground/10",
                        isOpen && "bg-transparent outline-1 -outline-offset-1 outline-muted-foreground/45 outline-dashed",
                      )}
                    >
                      <svg viewBox="0 0 24 24" className={cn("size-4 transition-[scale] duration-200 ease-[cubic-bezier(0.34,1.56,0.64,1)] motion-reduce:transition-none", !can && "scale-0")} fill="none" stroke="currentColor" strokeWidth="2.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                        <path d="m5 12.5 4.5 4.5L19 7.5" />
                      </svg>
                    </span>
                  </button>
                );
              })}
            </div>
          );
        })}
        <div className={cn(columns, "relative text-center")}>
          <span className="text-left text-xs text-muted-foreground @lg:pl-1.5 @lg:text-sm">
            <span className="@max-lg:hidden">Can come</span>
            <span className="@lg:hidden">Free</span>
          </span>
          {days.map(({ name }, index) => (
            <span key={name} className={cn("py-2 text-base font-semibold tabular-nums transition-colors duration-300", index === day ? "text-yellow-ink" : "text-muted-foreground")}>
              {countOn(group, plan, index)}
              <span className="sr-only"> can come on {name}</span>
            </span>
          ))}
        </div>
      </div>

      <p role="status" aria-live={busy ? "off" : "polite"} className="mt-4 min-h-10 px-1 text-pretty @lg:px-0">
        {summary(group, plan)}
      </p>

      <svg
        viewBox="0 0 24 24"
        aria-hidden="true"
        style={{ translate: `${hand.x}px ${hand.y}px` }}
        className={cn(
          "pointer-events-none absolute top-0 left-0 z-10 size-7 origin-top-left fill-foreground stroke-background drop-shadow-md transition-[translate,opacity,scale] duration-[650ms,250ms,120ms] ease-[cubic-bezier(0.3,0.7,0.2,1)] motion-reduce:hidden",
          hand.isShown ? "opacity-100" : "opacity-0",
          hand.isPressing && "scale-80",
        )}
        strokeWidth="1.5"
        strokeLinejoin="round"
      >
        <path d="M4 2.5 20 11l-7 2-3.5 6.5z" />
      </svg>
    </div>
  );
}

function Star({ isOn, className }: { isOn: boolean; className?: string }) {
  return (
    <svg
      viewBox="0 0 24 24"
      aria-hidden="true"
      className={cn(
        "size-4 shrink-0 stroke-2 transition-[scale,opacity] duration-200 motion-reduce:transition-none",
        // It shows for people who have to be there, and when one points at a name.
        isOn ? "fill-warning stroke-foreground" : "fill-card stroke-muted-foreground opacity-0 group-hover/must:opacity-100 group-focus-visible/must:opacity-100",
        className,
      )}
      strokeLinejoin="round"
    >
      <path d="m12 3 2.7 5.7 6.3.8-4.6 4.3 1.2 6.2-5.6-3.1-5.6 3.1 1.2-6.2L3 9.5l6.3-.8z" />
    </svg>
  );
}
