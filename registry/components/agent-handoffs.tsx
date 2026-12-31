"use client";

import { type ComponentProps, type ReactNode, useState } from "react";
import { type AgentState, Elapsed, RollText, StateIcon, stateNames } from "@/components/presets/agent-state";
import { cn } from "@/lib/utils";

export interface Handoff {
  /** Why the work goes on to the next one, in one short sentence. */
  reason: string;
  /** What the next one gets, such as files, notes or a branch. */
  items?: { label: string; icon?: ReactNode }[];
}

export interface HandoffStop {
  id: string;
  /** Who has the work: an agent, or a person. */
  name: string;
  /** Its logo or picture. Without it, the first letter shows. */
  icon?: ReactNode;
  /** Its part of the job in a few words, such as "Finds the cause". */
  role?: string;
  /** It has not started yet when you leave this out. */
  state?: AgentState;
  /** What it does right now, or what came out. */
  detail?: string;
  /** When it started and ended, in milliseconds, as Date.now() gives it. */
  startedAt?: number;
  endedAt?: number;
  /** What it gave to the next one. Leave it out until the work has moved on. */
  handoff?: Handoff;
}

export interface AgentHandoffsProps extends Omit<ComponentProps<"section">, "title" | "children"> {
  /** What the work is about. */
  title: string;
  /** In the order the work goes. The same agent can come back later as a new stop. */
  stops: HandoffStop[];
  locale?: string;
}

const curve = "ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none";

/** How one piece of work goes from agent to agent: who had it, why it moved on, and what went along. */
export function AgentHandoffs({ title, stops, locale, className, ...props }: AgentHandoffsProps) {
  const passed = stops.filter(({ handoff }) => handoff).length;
  // The one that has the work now: the first that got it and has not passed it on.
  const at = stops.findIndex(({ handoff }) => !handoff);
  const holder = stops[at < 0 ? stops.length - 1 : at];

  // Screen readers hear each move, but not the one that was there when the page opened.
  const [first] = useState(passed);

  return (
    <section
      data-slot="agent-handoffs"
      aria-label={title}
      className={cn("w-full rounded-xl bg-card text-sm text-card-foreground shadow-(--shadow-box)", className)}
      {...props}
    >
      <header className="flex items-baseline justify-between gap-4 border-b px-4 py-3.5">
        <h3 className="min-w-0 font-semibold text-pretty">{title}</h3>
        <p className="shrink-0 text-xs text-muted-foreground tabular-nums">
          {passed} {passed === 1 ? "handoff" : "handoffs"}
        </p>
      </header>
      <ol className="p-4">
        {stops.map((stop, index) => (
          <Stop key={stop.id} stop={stop} isHolder={stop === holder} isLast={index === stops.length - 1} locale={locale} />
        ))}
      </ol>
      <span role="status" className="sr-only">
        {passed !== first && holder ? `${holder.name} has the work now` : ""}
      </span>
    </section>
  );
}

function Stop({ stop, isHolder, isLast, locale }: { stop: HandoffStop; isHolder: boolean; isLast: boolean; locale?: string }) {
  const { name, icon, role, state = "waiting", detail, startedAt, endedAt, handoff } = stop;
  const isWaiting = state === "waiting";
  return (
    <li aria-current={isHolder && !isWaiting ? "step" : undefined} className="grid grid-cols-[2.25rem_1fr] gap-x-3">
      <span
        aria-hidden="true"
        className={cn(
          "relative grid size-9 place-items-center rounded-full border bg-card font-semibold transition-[opacity,border-color,box-shadow] duration-300 [&_img]:size-full [&_img]:rounded-full [&_img]:object-cover [&_svg]:size-4.5",
          curve,
          isWaiting && "border-dashed opacity-55",
          isHolder && !isWaiting && "border-foreground ring-3 ring-foreground/10",
        )}
      >
        {icon ?? name.charAt(0)}
      </span>
      <div className="flex min-w-0 items-start gap-3 pt-0.5">
        <div className="min-w-0 flex-1">
          <p className="flex min-w-0 flex-wrap items-baseline gap-x-2">
            <span className={cn("font-medium transition-colors duration-300", isWaiting && "text-muted-foreground")}>{name}</span>
            {role && <span className="text-xs text-muted-foreground">{role}</span>}
          </p>
          {detail && <RollText text={detail} working={state === "running"} className="text-xs/5 text-muted-foreground" />}
        </div>
        <Elapsed startedAt={startedAt} endedAt={endedAt} locale={locale} className="text-xs/5 text-muted-foreground" />
        <span className="flex h-5 items-center">
          <StateIcon state={state} />
          <span className="sr-only">{stateNames[state]}</span>
        </span>
      </div>

      {!isLast && (
        <>
          {/* The line to the next one. It fills from the top when the work moves on, with a dot in front. */}
          <span aria-hidden="true" className="relative mx-auto my-1.5 min-h-6 w-0.5 rounded-full bg-border">
            <span className={cn("absolute inset-0 origin-top rounded-full bg-foreground transition-[scale] duration-700", curve, handoff ? "scale-y-100" : "scale-y-0")} />
            <span className={cn("absolute inset-0 transition-[translate,opacity] duration-700", curve, handoff ? "translate-y-full opacity-0" : "opacity-0 starting:opacity-100")}>
              <span className="absolute -top-1 left-1/2 size-2 -translate-x-1/2 rounded-full bg-foreground" />
            </span>
          </span>
          <div className={cn("grid transition-[grid-template-rows,opacity] duration-400", curve, handoff ? "grid-rows-[1fr]" : "grid-rows-[0fr] opacity-0")}>
            <div className="min-h-0 overflow-hidden">
              {handoff && (
                <div className="mt-2 mb-5 rounded-lg bg-muted px-3 py-2.5 text-sm/5">
                  <p className="text-pretty">
                    <span className="sr-only">Passed on: </span>
                    {handoff.reason}
                  </p>
                  {handoff.items && handoff.items.length > 0 && (
                    <ul aria-label="What went along" className="mt-2 flex flex-wrap gap-1.5">
                      {handoff.items.map(({ label, icon: sign }) => (
                        <li key={label} className="flex h-6 max-w-full min-w-0 items-center gap-1.5 rounded-md bg-card px-2 text-xs font-medium shadow-(--shadow-box) [&_svg]:size-3.5 [&_svg]:shrink-0">
                          {sign}
                          <span className="truncate">{label}</span>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              )}
              {!handoff && <div className="h-5" />}
            </div>
          </div>
        </>
      )}
    </li>
  );
}
