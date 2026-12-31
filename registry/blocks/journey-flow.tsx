"use client";

import { type ReactNode, useState } from "react";
import { Button } from "@/components/presets/button";
import { Card } from "@/components/presets/card";
import { EmptyState } from "@/components/presets/empty-state";
import { JourneyFlowChart } from "@/components/presets/journey-flow-chart";
import { commonWays, countJourneys, type Journey, type JourneyStop, stopKey, traceStop } from "@/components/presets/journey-flow-sums";
import { Skeleton } from "@/components/presets/skeleton";
import { cn } from "@/lib/utils";

export type { Journey };

export interface JourneyFlowProps {
  title?: string;
  /** The ways people went. Leave it out while you load. */
  journeys?: Journey[];
  /** The screen that people should reach. A journey ends there. */
  goal?: string;
  /** How many steps to show, and how many screens in each before the small ones are added up. */
  depth?: number;
  most?: number;
  /** The screen that is open at the start. The first step is 1. */
  defaultSelected?: { step: number; screen: string };
  /** Goes beside the title, such as a filter. */
  actions?: ReactNode;
  /** Shows gray shapes, also when the journeys are missing. */
  loading?: boolean;
  /** Says that loading did not work. */
  failed?: boolean;
  onRetry?: () => void;
  locale?: string;
}

/** The ways people really take, step by step, and where they leave. */
export function JourneyFlow({ title = "Ways through the app", journeys, goal, depth = 5, most = 4, defaultSelected, actions, loading, failed, onRetry, locale = "en-US" }: JourneyFlowProps) {
  const [selected, setSelected] = useState(defaultSelected && stopKey(defaultSelected.step - 1, defaultSelected.screen));
  const [pointed, setPointed] = useState<string>();
  const flow = countJourneys(journeys ?? [], { depth, most, goal });

  if (loading || failed || flow.total === 0) return <Without title={title} actions={actions} loading={loading || (!journeys && !failed)} failed={failed} onRetry={onRetry} />;

  const write = new Intl.NumberFormat(locale).format;
  const format = new Intl.NumberFormat(locale, { style: "percent" }).format;
  /** Some people never read as 0%, and not all of them never as 100%. */
  function percent(part: number, whole: number) {
    const rounded = Math.round((part / (whole || 1)) * 100);
    if (part > 0 && rounded === 0) return `<${format(0.01)}`;
    if (part < whole && rounded === 100) return `>${format(0.99)}`;
    return format(part / (whole || 1));
  }
  const nameOf = (screen?: string) => screen ?? "Other screens";

  const stops = flow.steps.flat();
  const find = (key?: string) => stops.find((stop) => stop.key === key);
  const open = find(selected);
  const shown = find(pointed) ?? open;
  const trace = shown && traceStop(flow, shown.key);
  const leaks = stops.filter(({ left }) => left > 0).sort((a, b) => b.left - a.left);
  const reached = flow.ways.reduce((sum, way) => sum + (way.reachesGoal ? way.people : 0), 0);
  const place = ({ step }: JourneyStop) => (step === 0 ? "at the start" : `at step ${step + 1}`);
  const rows = (side: "from" | "to") =>
    flow.links
      .filter((link) => link[side === "from" ? "to" : "from"] === open?.key)
      .sort((a, b) => b.people - a.people)
      .map((link) => ({ key: link.key, name: nameOf(find(link[side])?.screen), people: link.people, onPick: () => setSelected(link[side]) }));

  return (
    <Card className="@container w-full gap-0 overflow-hidden p-0">
      <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-4 p-4 @lg:p-5">
        <div>
          <h2 className="font-semibold">{title}</h2>
          <p className="mt-1 text-sm text-muted-foreground tabular-nums">
            {write(flow.total)} people
            {goal && (
              <>
                , <span className="font-medium text-foreground">{percent(reached, flow.total)}</span> got to “{goal}”
              </>
            )}
          </p>
        </div>
        {actions}
      </div>

      <JourneyFlowChart flow={flow} traced={trace?.sums} selected={open?.key} worst={leaks[0]?.key} onSelect={(key) => setSelected(selected === key ? undefined : key)} onPoint={setPointed} nameOf={nameOf} write={write} percent={percent} />

      <div className="border-t p-4 @lg:p-5">
        {open ? (
          <>
            <div className="flex flex-wrap items-start justify-between gap-x-6 gap-y-3">
              <div aria-live="polite">
                <h3 className="font-semibold">
                  {nameOf(open.screen)} <span className="font-normal text-muted-foreground">{place(open)}</span>
                </h3>
                <p className="mt-1 text-sm text-pretty text-muted-foreground tabular-nums">
                  {write(open.people)} people were here.
                  {!open.isGoal && open.left > 0 && ` ${percent(open.left, open.people)} of them left the app.`}
                  {goal && !open.isGoal && ` ${percent(traceStop(flow, open.key).goal, open.people)} got to “${goal}”.`}
                </p>
              </div>
              <Button variant="secondary" size="sm" onClick={() => setSelected(undefined)}>
                Show all ways
              </Button>
            </div>
            <div className="mt-5 grid gap-x-10 gap-y-6 @2xl:grid-cols-2">
              <Rows as="h4" title="Where they came from" rows={open.step === 0 ? [] : rows("from")} empty="This is where they started." whole={open.people} {...{ write, percent }} />
              <Rows as="h4" title="Where they went" rows={[...rows("to"), ...(open.left > 0 ? [{ key: "left", name: "Left the app", people: open.left, isLoss: true }] : [])].sort((a, b) => b.people - a.people)} empty={open.isGoal ? "This is the goal." : "They went on after the last step shown here."} whole={open.people} {...{ write, percent }} />
            </div>
          </>
        ) : (
          <div className="grid gap-x-10 gap-y-6 @2xl:grid-cols-2">
            <Rows title="Where most people leave" rows={leaks.slice(0, 4).map((stop) => ({ key: stop.key, name: nameOf(stop.screen), detail: place(stop), people: stop.left, isLoss: true, onPick: () => setSelected(stop.key) }))} empty="Nobody left." whole={flow.total} {...{ write, percent }} />
            <Rows title="The most common ways" rows={commonWays(journeys ?? [], 4).map(({ screens, people }) => ({ key: JSON.stringify(screens), name: screens.join(" › "), people }))} empty="" whole={flow.total} {...{ write, percent }} />
          </div>
        )}
      </div>
    </Card>
  );
}

interface RowsProps {
  as?: "h3" | "h4";
  title: string;
  rows: { key: string; name: string; detail?: string; people: number; isLoss?: boolean; onPick?: () => void }[];
  empty: string;
  whole: number;
  write: (people: number) => string;
  percent: (part: number, whole: number) => string;
}

/** A short list with a thin bar under each row. */
function Rows({ as: Heading = "h3", title, rows, empty, whole, write, percent }: RowsProps) {
  return (
    <section className="min-w-0 text-sm">
      <Heading className="mb-2 text-muted-foreground">{title}</Heading>
      {rows.length === 0 && <p className="py-1.5">{empty}</p>}
      <ul className="space-y-1">
        {rows.map(({ key, name, detail, people, isLoss, onPick }) => {
          const Tag = onPick ? "button" : "div";
          return (
            <li key={key}>
              <Tag {...(onPick && { type: "button" as const, onClick: onPick })} className={cn("-mx-2 block w-[calc(100%+1rem)] rounded-md px-2 py-2 text-start", onPick && "cursor-pointer outline-ring transition-colors hover:bg-accent focus-visible:outline-2 focus-visible:-outline-offset-2")}>
                <span className="flex items-baseline gap-3">
                  <span className="min-w-0 flex-1 text-pretty">
                    {name} {detail && <span className="text-muted-foreground">{detail}</span>}
                  </span>
                  <span className="tabular-nums">{write(people)}</span>
                  <span className="min-w-9 text-end font-medium tabular-nums">{percent(people, whole)}</span>
                </span>
                <span aria-hidden="true" className="mt-1.5 block h-1 rounded-full bg-muted">
                  <span className={cn("block h-full rounded-full", isLoss ? "bg-destructive/70" : "bg-chart-1")} style={{ width: `${Math.max((people / whole) * 100, 1)}%` }} />
                </span>
              </Tag>
            </li>
          );
        })}
      </ul>
    </section>
  );
}

function Without({ title, actions, loading, failed, onRetry }: Pick<JourneyFlowProps, "title" | "actions" | "loading" | "failed" | "onRetry">) {
  return (
    <Card aria-busy={loading} className="@container w-full gap-0 p-0">
      <div className="flex flex-wrap items-start justify-between gap-4 p-4 @lg:p-5">
        <h2 className="font-semibold">{title}</h2>
        {actions}
      </div>
      {loading ? (
        <div className="flex gap-6 px-4 pb-5 @lg:px-5">
          <span role="status" className="sr-only">
            Loading the ways
          </span>
          {[100, 78, 60, 46].map((size) => (
            <Skeleton key={size} className="flex-1 opacity-60" style={{ height: size * 2.6 }} />
          ))}
        </div>
      ) : (
        <EmptyState
          className="border-t"
          kind={failed ? "error" : "first"}
          title={failed ? "The ways did not load" : "Nobody was here yet"}
          description={failed ? "Check your connection and try again." : "The first ways show up as soon as people use the app."}
          action={
            failed &&
            onRetry && (
              <Button variant="secondary" onClick={onRetry}>
                Try again
              </Button>
            )
          }
        />
      )}
    </Card>
  );
}
