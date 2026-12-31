"use client";

import { type CSSProperties, type KeyboardEvent, type PointerEvent, useRef, useState } from "react";
import { Badge } from "@/components/presets/badge";
import { Button } from "@/components/presets/button";
import { Card } from "@/components/presets/card";
import { EmptyState } from "@/components/presets/empty-state";
import { RetentionChart } from "@/components/presets/retention-chart";
import { averageAt, furthest, pointsBetween, shareAt, type StartMonth } from "@/components/presets/retention-sums";
import { Skeleton } from "@/components/presets/skeleton";
import { cn } from "@/lib/utils";

export interface RetentionProps {
  title?: string;
  /** The months people started in, oldest first. Leave it out while you load. */
  groups?: StartMonth[];
  /** How many of the newest months to show, and how many months later to follow them. */
  most?: number;
  /** Shows gray shapes, also when the months are missing. */
  loading?: boolean;
  /** Says that loading did not work. */
  failed?: boolean;
  onRetry?: () => void;
  locale?: string;
}

export function Retention({ title = "Who stays", groups: all, most = 12, loading, failed, onRetry, locale = "en-US" }: RetentionProps) {
  const groups = (all ?? []).filter(({ people }) => people.length > 0).slice(-most).map((group) => ({ ...group, people: group.people.slice(0, most) }));
  const [chosen, setChosen] = useState<string>();
  /** The place people point at, or move to with the arrow keys. */
  const [place, setPlace] = useState<{ row: number; age: number }>();
  const box = useRef<HTMLDivElement>(null);

  if (loading || failed || groups.length === 0) return <Without title={title} loading={loading || (!all && !failed)} failed={failed} onRetry={onRetry} />;

  const chosenRow = Math.max(chosen === undefined ? furthest(groups) : groups.findIndex(({ month }) => month === chosen), 0);
  const row = Math.min(place?.row ?? chosenRow, groups.length - 1);
  const group = groups[row];
  const newest = group.people.length - 1;
  const age = group.people[0] === 0 ? 0 : Math.min(place?.age ?? newest, newest);

  const ages = Array.from({ length: Math.max(...groups.map(({ people }) => people.length)) }, (_, index) => index);
  const average = ages.map((at) => averageAt(groups, at));
  const others = groups.filter((one) => one !== group);
  const shares = groups.flatMap((one) => ages.slice(1).flatMap((at) => shareAt(one, at) ?? []));
  const [lowest, highest] = [Math.min(...shares), Math.max(...shares)];

  const count = new Intl.NumberFormat(locale).format;
  /** Large numbers get short, such as 120K, so they fit in their column. */
  const short = (people: number) => (people < 10_000 ? count(people) : new Intl.NumberFormat(locale, { notation: "compact", maximumFractionDigits: 1 }).format(people));
  const percent = new Intl.NumberFormat(locale, { style: "percent" }).format;
  const write = (share: number | null) => (share === null ? "" : percent(Math.round(share * 100) / 100));
  const monthName = ({ month }: StartMonth, options: Intl.DateTimeFormatOptions = { month: "long", year: "numeric" }) =>
    new Date(`${month}-01T00:00:00Z`).toLocaleDateString(locale, { ...options, timeZone: "UTC" });
  const later = (at: number) => (at === 1 ? "one month later" : `${count(at)} months later`);
  const inWords = (one: StartMonth, at: number) => `${count(one.people[at])} of ${count(one.people[0])} people`;

  /** How a month differs from all other months together, at the same age. */
  function compare(one: StartMonth, at: number) {
    const own = shareAt(one, at);
    const usual = averageAt(groups.filter((other) => other !== one), at);
    if (at === 0 || own === null) return "";
    if (usual === null) return "No other month is this old yet";
    const points = pointsBetween(own, usual);
    return points === 0 ? "The same as in the other months" : `${count(Math.abs(points))} ${Math.abs(points) === 1 ? "point" : "points"} ${points > 0 ? "more" : "less"} than in the other months`;
  }

  /**
   * The strongest tone stops at 34%, so the numbers on it can always be read.
   * Most shares are in the upper half. The square pulls those apart, so 86% and 58% do not look the same.
   */
  const tone = (share: number | null): CSSProperties =>
    share === null ? {} : { backgroundColor: `color-mix(in oklab, var(--chart-1) ${(4 + (highest > lowest ? Math.min(Math.max((share - lowest) / (highest - lowest), 0), 1) ** 2 : 1) * 30).toFixed(1)}%, var(--card))` };
  /**
   * On a phone only every second month has a tile. It takes the room of the one at its side too, so it still stands below its point in the chart.
   * The newest month of the chosen row always has one, because the number at the top is about it. The first month then takes the free room before it.
   */
  const isEven = groups[chosenRow].people.length > 1 && groups[chosenRow].people.length % 2 === 1;
  const onPhone = (at: number) => at === 1 || (at > 0 && at % 2 === Number(!isEven));
  const wide = (at: number) => (at === 1 && isEven ? "@max-2xl:-ml-[145%] @max-2xl:mr-[50%]" : "@max-2xl:-mx-[50%]");
  const tile = (at: number) => cn("grid h-8.5 place-items-center rounded-sm @max-2xl:rounded-[5px]", at > 0 && (onPhone(at) ? wide(at) : "@max-2xl:opacity-0"));
  /** Only the oldest months have the later columns, so the row of all months can go up again. */
  const goesUp = average.some((share, at) => at > 1 && share !== null && share > (average[at - 1] ?? 1));

  const compared = compare(group, age);
  const usual = averageAt(others, age);
  const better = usual === null || age === 0 ? 0 : pointsBetween(shareAt(group, age) ?? usual, usual);

  function goTo(nextRow: number, nextAge: number) {
    const to = Math.min(Math.max(nextRow, 0), groups.length - 1);
    const next = { row: to, age: Math.min(Math.max(nextAge, 0), groups[to].people.length - 1) };
    setPlace(next);
    return next;
  }

  /** The chart and the table have the same columns, so pointing at either one means the same month later. */
  function point(event: PointerEvent<HTMLDivElement>) {
    const { left, width } = event.currentTarget.getBoundingClientRect();
    const names = box.current?.querySelector("th")?.offsetWidth ?? 0;
    const rest = box.current?.querySelector<HTMLElement>("col:last-child")?.offsetWidth ?? 0;
    const at = Math.floor(((event.clientX - left - names) / (width - names - rest)) * ages.length);
    const under = document.elementFromPoint(event.clientX, event.clientY);
    const over = under?.closest<HTMLElement>("[data-row]");
    const own = under?.closest<HTMLElement>("[data-age]");
    goTo(over ? Number(over.dataset.row) : chosenRow, own ? Number(own.dataset.age) : at < 0 ? ages.length : at);
  }

  function onKeyDown(event: KeyboardEvent) {
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      setChosen(group.month);
      return;
    }
    const next = { ArrowUp: [row - 1, age], ArrowDown: [row + 1, age], ArrowLeft: [row, age - 1], ArrowRight: [row, age + 1], Home: [row, 0], End: [row, newest] }[event.key];
    if (!next) return;
    event.preventDefault();
    const { row: toRow, age: toAge } = goTo(next[0], next[1]);
    box.current?.querySelector<HTMLElement>(`[data-row="${toRow}"] [data-age="${toAge}"]`)?.focus();
  }

  return (
    <Card className="@container w-full max-w-4xl gap-0 p-0">
      <h2 className="px-4 pt-4 font-semibold @lg:px-5 @lg:pt-5">{title}</h2>
      <div className="px-4 pt-4 @lg:px-5">
        <div className="min-w-0">
          <p className="text-sm text-muted-foreground">
            Started in {monthName(group)}
            {age > 0 && `, ${later(age)}`}
          </p>
          {/* The place of the badge is always there, so the table below does not jump. */}
          <div className="mt-1 flex flex-col gap-x-3 gap-y-1.5 @lg:flex-row @lg:items-center">
            <p className="text-4xl leading-11 font-semibold tracking-tight tabular-nums">{age === 0 ? count(group.people[0]) : write(shareAt(group, age))}</p>
            <div className="flex h-5.5">
              {compared && (
                <Badge variant={better > 0 ? "green" : better < 0 ? "destructive" : "secondary"} className="tabular-nums">
                  {better !== 0 && <Arrow down={better < 0} />}
                  {compared}
                </Badge>
              )}
            </div>
          </div>
          <p className="mt-1 text-sm text-muted-foreground tabular-nums">{age === 0 ? "people started" : `${inWords(group, age)} are still here.`}</p>
          <p className="min-h-5 text-sm text-pretty">{group.note}</p>
        </div>
      </div>

      <div className="p-3 @lg:p-4">
        <div
          ref={box}
          onPointerMove={point}
          onPointerDown={point}
          onPointerLeave={(event) => event.pointerType === "mouse" && setPlace(undefined)}
          onClick={() => setChosen(group.month)}
          className="cursor-pointer touch-pan-y select-none [--names:2.75rem] [--rest:0.75rem] @2xl:[--names:6.5rem] @2xl:[--rest:0rem]"
        >
          <RetentionChart
            name={monthName(group, { month: "long" })}
            line={ages.map((at) => shareAt(group, at))}
            others={ages.map((at) => averageAt(others, at))}
            age={age}
            lowest={lowest}
            write={(share) => percent(share)}
          />
          <table role="grid" aria-label={`${title}: the part of each month that is still here later`} onKeyDown={onKeyDown} className="w-full table-fixed text-center text-xs tabular-nums @2xl:text-xs @3xl:text-sm">
            <colgroup>
              <col className="w-(--names)" />
              <col span={ages.length} />
              {/* Safari takes a width of 0 for none at all and gives it the width of a month. */}
              <col className="w-(--rest) @2xl:hidden" />
            </colgroup>
            <thead>
              <tr className="h-8 text-muted-foreground">
                <th scope="col" className="w-(--names) pl-1 text-left font-normal">
                  <span className="@max-2xl:sr-only">Started</span>
                </th>
                {ages.map((at) => (
                  <th key={at} scope="col" className={cn("p-0 font-normal", at === age && "text-foreground")}>
                    {at === 0 ? <span className="@max-2xl:sr-only">People</span> : <span className={cn("block", onPhone(at) ? wide(at) : "@max-2xl:invisible")}>{count(at)}</span>}
                    {at > 0 && <span className="sr-only"> {at === 1 ? "month" : "months"} later</span>}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {groups.map((one, index) => (
                <tr key={one.month} data-row={index} aria-selected={index === chosenRow} className={cn("rounded-md", index === chosenRow && "outline-2 outline-foreground")}>
                  <th scope="row" className={cn("h-9 truncate pr-2 pl-1 text-left font-normal whitespace-nowrap text-muted-foreground transition-colors @2xl:text-sm", index === row && "font-medium text-foreground")}>
                    <span className="@max-2xl:hidden">{monthName(one, { month: "short", year: "numeric" })}</span>
                    <span className="@2xl:hidden">{monthName(one, { month: "short" })}</span>
                  </th>
                  {ages.map((at) =>
                    at < one.people.length ? (
                      <td
                        key={at}
                        data-age={at}
                        tabIndex={index === row && at === age ? 0 : -1}
                        onFocus={(event) => event.currentTarget.matches(":focus-visible") && setPlace({ row: index, age: at })}
                        onBlur={() => setPlace(undefined)}
                        className="group p-px outline-none"
                      >
                        <span
                          className={cn(
                            tile(at),
                            "outline-offset-0 outline-foreground group-focus-visible:relative group-focus-visible:z-1 group-focus-visible:opacity-100 group-focus-visible:outline-2",
                            at === 0 && "text-muted-foreground",
                            place && index === row && at === age && "outline-2",
                          )}
                          style={at === 0 ? undefined : tone(shareAt(one, at))}
                        >
                          <span className={cn(at === 0 && "@max-2xl:sr-only")}>{at === 0 ? short(one.people[0]) : write(shareAt(one, at))}</span>
                          {at > 0 && <span className="sr-only">{`, ${inWords(one, at)}. ${compare(one, at)}`}</span>}
                        </span>
                      </td>
                    ) : (
                      <td key={at} aria-hidden="true" />
                    ),
                  )}
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <th scope="row" className="truncate pt-3 pr-2 pl-1 text-left font-normal text-muted-foreground @2xl:text-sm">
                  <span className="@max-2xl:hidden">All months</span>
                  <span className="@2xl:hidden">All</span>
                </th>
                {average.map((share, at) => (
                  <td key={at} className="p-px pt-3">
                    <span
                      className={cn(tile(at), at === 0 && "text-muted-foreground")}
                      style={at === 0 ? undefined : tone(share)}
                    >
                      <span className={cn(at === 0 && "@max-2xl:sr-only")}>{at === 0 ? short(groups.reduce((sum, { people }) => sum + people[0], 0)) : write(share)}</span>
                    </span>
                  </td>
                ))}
              </tr>
            </tfoot>
          </table>
        </div>
        {goesUp && <p className="mt-3 pl-1 text-xs text-pretty text-muted-foreground">Only the oldest months have a number in the later columns, so the last row can go up again.</p>}
        {/* What the tones mean. */}
        <p aria-hidden="true" className="mt-3 flex items-center justify-end gap-2 text-xs text-muted-foreground tabular-nums @2xl:hidden">
          {write(lowest)}
          <span className="h-2 w-16 rounded-full bg-linear-to-r from-[color-mix(in_oklab,var(--chart-1)_5%,var(--card))] to-[color-mix(in_oklab,var(--chart-1)_34%,var(--card))]" />
          {write(highest)} still here
        </p>
      </div>
    </Card>
  );
}

function Arrow({ down }: { down: boolean }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={down ? "M12 5v14M6 13l6 6 6-6" : "M12 19V5M6 11l6-6 6 6"} />
    </svg>
  );
}

/** What shows while there are no months: loading, a problem, or nothing yet. */
function Without({ title, loading, failed, onRetry }: Pick<RetentionProps, "title" | "loading" | "failed" | "onRetry">) {
  return (
    <Card aria-busy={loading} className="@container w-full max-w-4xl gap-0 p-0">
      <h2 className="p-4 font-semibold @lg:p-5">{title}</h2>
      {loading ? (
        <div className="px-4 pb-4 @lg:px-5 @lg:pb-5">
          <span role="status" className="sr-only">
            Loading months
          </span>
          <Skeleton className="w-44" />
          <Skeleton className="mt-3 h-8 w-24" />
          <Skeleton className="mt-8 h-40 opacity-60" />
          <div className="mt-6 grid gap-1">
            {[100, 90, 80, 70, 60, 50, 40].map((width) => (
              <Skeleton key={width} className="h-8" style={{ width: `${width}%` }} />
            ))}
          </div>
        </div>
      ) : (
        <EmptyState
          className="border-t"
          kind={failed ? "error" : "first"}
          title={failed ? "The months did not load" : "Nobody has started yet"}
          description={failed ? "Check your connection and try again." : "One month after the first customer you see here who stays."}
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
