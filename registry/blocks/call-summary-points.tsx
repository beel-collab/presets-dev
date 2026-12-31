"use client";

import { Avatar } from "@/components/presets/avatar";
import { Button } from "@/components/presets/button";
import { type Call, type CallPoint, colorOf, writeDay, writeTime } from "@/components/presets/call-summary-parts";
import { PointMark } from "@/components/presets/call-summary-player";
import { Checkbox } from "@/components/presets/checkbox";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/presets/dropdown-menu";
import { cn } from "@/lib/utils";

const titles = { decision: "Decisions", task: "Tasks", question: "Still open" };

export interface CallPointsProps {
  kind: CallPoint["kind"];
  points: CallPoint[];
  call: Call;
  chosen?: string;
  problem?: { id: string; text: string };
  onChoose: (point: CallPoint) => void;
  onChange: (point: CallPoint) => void;
  locale: string;
}

/** The points of one kind. A press on one goes to the moment in the call. */
export function CallPoints({ kind, points, call, chosen, problem, onChoose, onChange, locale }: CallPointsProps) {
  const list = points.filter((point) => point.kind === kind);
  if (list.length === 0) return null;
  return (
    <section aria-label={titles[kind]}>
      <h3 className="flex items-center gap-2 text-base leading-6 font-semibold">
        <PointMark kind={kind} />
        {titles[kind]}
      </h3>
      <ul className="-mx-2.5 mt-1.5 grid gap-0.5">
        {list.map((point) => {
          const turn = call.turns.find(({ id }) => id === point.turn);
          return (
            <li key={point.id} className={cn("relative flex gap-3 rounded-lg px-2.5 py-2 transition-colors duration-200 motion-reduce:transition-none", chosen === point.id ? "bg-muted" : "has-[[data-point]:hover]:bg-muted/60")}>
              {kind === "task" && <Checkbox aria-label={point.text} checked={Boolean(point.isDone)} onCheckedChange={(isDone) => onChange({ ...point, isDone })} className="z-10 mt-px pointer-coarse:after:-inset-3" />}
              <div className="min-w-0 flex-1">
                <div className="flex items-baseline gap-3">
                  <button
                    type="button"
                    data-point={point.id}
                    disabled={!turn}
                    onClick={() => onChoose(point)}
                    className={cn(
                      "min-w-0 flex-1 cursor-pointer rounded-sm text-left leading-5 text-pretty outline-none wrap-anywhere after:absolute after:inset-0 after:rounded-lg after:-outline-offset-2 after:outline-ring focus-visible:after:outline-2 disabled:cursor-default",
                      point.isDone && "text-muted-foreground line-through",
                    )}
                  >
                    {point.text}
                    {turn && <span className="sr-only">, said at {writeTime(turn.from)}</span>}
                  </button>
                  {turn && (
                    <span aria-hidden="true" className="shrink-0 text-sm text-muted-foreground tabular-nums">
                      {writeTime(turn.from)}
                    </span>
                  )}
                </div>
                {kind === "task" && (
                  <div className="mt-1 flex flex-wrap items-center gap-x-2 text-muted-foreground">
                    <OwnerMenu point={point} call={call} onChange={onChange} />
                    {point.due && <span className="tabular-nums">until {writeDay(point.due, locale)}</span>}
                  </div>
                )}
                {problem?.id === point.id && (
                  <p role="alert" className="mt-1 text-destructive">
                    {problem.text}
                  </p>
                )}
              </div>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function OwnerMenu({ point, call: { people }, onChange }: { point: CallPoint; call: Call; onChange: (point: CallPoint) => void }) {
  const owner = people.find(({ id }) => id === point.owner);
  return (
    <DropdownMenu>
      <DropdownMenuTrigger render={<Button variant="ghost" size="sm" className="z-10 -ml-1.5 h-7 gap-1.5 px-1.5 text-sm font-normal text-foreground pointer-coarse:h-11" />}>
        {owner && <Avatar size="sm" name={owner.name} src={owner.src} aria-hidden="true" className={cn("size-5 text-[0.5625rem]", colorOf(people, owner.id).avatar)} />}
        {owner?.name ?? "Nobody yet"}
        <span className="sr-only">does this: {point.text}</span>
        <svg viewBox="0 0 24 24" className="size-3.5 text-muted-foreground" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="m6 9 6 6 6-6" />
        </svg>
      </DropdownMenuTrigger>
      <DropdownMenuContent>
        {people.map(({ id, name, src }) => (
          <DropdownMenuItem key={id} onClick={() => id !== point.owner && onChange({ ...point, owner: id })}>
            <Avatar size="sm" name={name} src={src} aria-hidden="true" className={cn("size-6 text-[0.625rem]", colorOf(people, id).avatar)} />
            {name}
          </DropdownMenuItem>
        ))}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}
