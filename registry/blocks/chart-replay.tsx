"use client";

import { useRef, useState } from "react";
import { Button } from "@/components/presets/button";
import { Card } from "@/components/presets/card";
import { ChartTable, seriesFill, useWhenSeen } from "@/components/presets/chart-parts";
import { usePlay } from "@/components/presets/chart-replay-play";
import { placesOf, type ReplayMoment, type ReplaySeries, tell, turnsOf } from "@/components/presets/chart-replay-story";
import { Timeline } from "@/components/presets/chart-replay-timeline";
import { EmptyState } from "@/components/presets/empty-state";
import { SegmentedControl } from "@/components/presets/segmented-control";
import { Skeleton } from "@/components/presets/skeleton";
import { cn } from "@/lib/utils";

/** How many rows there are. The followed one always has a row, also when it is further down. */
const mostRows = 8;
const rowHeight = 40;
const speeds = [
  { value: "0.5", label: "Slow" },
  { value: "1", label: "Normal" },
  { value: "2", label: "Fast" },
];

export interface ChartReplayProps {
  title: string;
  /** Leave it out while you load. */
  series?: ReplaySeries[];
  /** The moments from old to new. Each series has one number for each of them. Leave it out while you load. */
  moments?: ReplayMoment[];
  /** The name of the series that is followed at first. Without it, the largest one at the end. */
  follow?: string;
  /** What the numbers count, such as "teams". */
  unit: string;
  format?: Intl.NumberFormatOptions;
  /** Plays once by itself when it comes into view. Without it, it waits for Play. */
  playInView?: boolean;
  /** Shows gray shapes, also when the series or the moments are missing. */
  loading?: boolean;
  /** Says that loading did not work. */
  failed?: boolean;
  onRetry?: () => void;
  locale?: string;
}

export function ChartReplay({ title, series, moments, follow, unit, format, playInView = false, loading, failed, onRetry, locale = "en-US" }: ChartReplayProps) {
  const [speed, setSpeed] = useState("1");
  /** The row people pressed. Before that, it is `follow`. */
  const [pressed, setPressed] = useState<string>();
  const chosen = pressed ?? follow;
  /** What screen readers hear after a press. While it plays there are too many news to say them all. */
  const [said, setSaid] = useState("");
  const { isPlaying, isRunning, at, moment, play, stop, goTo } = usePlay(moments?.length ?? 0, Number(speed));
  const [hasPlayed, setHasPlayed] = useState(false);
  const card = useRef<HTMLDivElement>(null);

  function start() {
    play();
    setHasPlayed(true);
    setSaid("");
  }

  const hasNumbers = series?.some(({ values }) => values.some((value) => typeof value === "number"));
  useWhenSeen(card, playInView && !loading && !failed && hasNumbers && moments && moments.length > 1 ? 1 : undefined, start);
  if (loading || failed || !series || !moments || !hasNumbers || moments.length === 0) return <Without title={title} loading={loading || (!failed && !(series && moments))} failed={failed} onRetry={onRetry} />;

  const last = moments.length - 1;
  const places = placesOf(series, moments.length);
  const found = series.findIndex(({ name }) => name === chosen);
  const followed = found >= 0 ? found : Math.max(places.findIndex((place) => place[last] === 1), 0);
  const write = new Intl.NumberFormat(locale, format).format;
  const percent = new Intl.NumberFormat(locale, { style: "percent", maximumFractionDigits: 0 }).format;
  const list = new Intl.ListFormat(locale);
  const story = (index: number, who = followed) => tell({ series, places, moments, followed: who, at: index, unit, write, percent, list: (names) => list.format(names) });
  const turns = series.length > 1 ? turnsOf(places[followed]) : [];
  const nextTurn = turns.find((turn) => turn.at > moment) ?? turns[0];

  // One scale for the whole time, so a longer bar is always a larger number.
  const largest = Math.max(...series.flatMap(({ values }) => values.map((value) => value ?? 0))) || 1;
  const rows = Math.min(series.length, mostRows);
  const [floor, ceil] = [Math.floor(at), Math.ceil(at)];
  const sizeOf = ({ values }: ReplaySeries) => (values[floor] ?? 0) + ((values[ceil] ?? 0) - (values[floor] ?? 0)) * (at - floor);

  const isOver = hasPlayed && !isPlaying && moment === last;

  return (
    <Card ref={card} className="@container w-full max-w-3xl gap-0 p-4 @lg:p-5">
      <div className="flex items-start justify-between gap-4 @max-lg:flex-col @max-lg:gap-0">
        <h2 className="text-lg leading-7 font-semibold">{title}</h2>
        <p className="shrink-0 text-lg leading-7 font-semibold tabular-nums @lg:text-2xl">{moments[moment].name}</p>
      </div>
      <p className="mt-1 min-h-12 max-w-xl text-pretty text-muted-foreground @max-lg:min-h-18">{story(moment)}</p>
      <p role="status" className="sr-only">
        {said}
      </p>

      <ul aria-label={`Ranking in ${moments[moment].name}`} className="relative -mx-2 mt-1" style={{ height: rows * rowHeight }}>
        {series.map((one, index) => {
          const place = places[index][moment];
          const isFollowed = index === followed;
          // The followed one takes the last row when its real place is below that.
          const row = place === null ? rows : isFollowed ? Math.min(place, rows) - 1 : place - 1;
          const isPushed = !isFollowed && row === rows - 1 && (places[followed][moment] ?? 0) > rows;
          const isShown = row < rows && !isPushed;
          // Always a real number of this moment, never one in between.
          const number = one.values[moment] == null ? "" : write(one.values[moment]);
          const transform = `translateX(${(sizeOf(one) / largest) * 100 - 100}%)`;
          return (
            <li
              key={one.name}
              inert={!isShown}
              className={cn("absolute inset-x-0 top-0 transition-[transform,opacity] duration-400 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none", !isShown && "opacity-0", isFollowed && "z-1")}
              style={{ height: rowHeight, transform: `translateY(${Math.min(row, rows) * rowHeight}px)` }}
            >
              <button
                type="button"
                aria-pressed={isFollowed}
                onClick={() => {
                  setPressed(one.name);
                  if (!isPlaying) setSaid(story(moment, index));
                }}
                className="group flex size-full cursor-pointer items-center gap-3 rounded-md px-2 text-left text-sm outline-ring transition-colors hover:bg-accent focus-visible:outline-2 @max-sm:flex-wrap @max-sm:content-center @max-sm:gap-y-1"
              >
                {series.length > 1 && <span className={cn("w-5 shrink-0 text-right tabular-nums", isFollowed ? "font-semibold" : "text-muted-foreground")}>{place}</span>}
                <span title={one.name} className={cn("w-24 shrink-0 truncate @max-sm:flex-1 @lg:w-32", isFollowed && "font-semibold")}>
                  {one.name}
                </span>
                {/* On a phone the bar goes under the name, so it is long enough to compare. */}
                <span aria-hidden="true" className={cn("relative h-5 min-w-0 flex-1 @max-sm:order-last @max-sm:h-1.5 @max-sm:flex-none @sm:mr-16", series.length > 1 ? "@max-sm:ml-8 @max-sm:w-[calc(100%-2rem)]" : "@max-sm:w-full")}>
                  <span className="block h-full overflow-hidden rounded-sm">
                    <span
                      className={cn(
                        "block h-full rounded-sm transition-[transform,background-color] ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none",
                        isRunning ? "duration-0" : "duration-400",
                        // Only the followed one has a color, so it is easy to follow.
                        isFollowed ? seriesFill(0) : "bg-foreground/15 group-hover:bg-foreground/25",
                      )}
                      style={{ transform }}
                    />
                  </span>
                  {/* The number goes along at the end of its bar. */}
                  <span className={cn("absolute inset-0 transition-transform ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none @max-sm:hidden", isRunning ? "duration-0" : "duration-400", isFollowed && "font-semibold")} style={{ transform }}>
                    <span className="absolute left-full pl-2.5 leading-5 whitespace-nowrap tabular-nums">{number}</span>
                  </span>
                </span>
                <span className={cn("min-w-12 shrink-0 text-right tabular-nums @sm:sr-only", isFollowed && "font-semibold")}>{number}</span>
              </button>
            </li>
          );
        })}
      </ul>

      <div className="mt-5 mb-2 flex flex-wrap items-baseline justify-between gap-x-4 text-xs text-muted-foreground">
        <span>
          <span className="font-medium text-foreground">{series[followed].name}</span>, {unit} over time
        </span>
        {turns.length > 0 && <span>▲▼ New place in the ranking</span>}
      </div>
      <Timeline
        values={series[followed].values}
        moments={moments}
        turns={turns}
        at={at}
        moment={moment}
        isRunning={isRunning}
        color={0}
        text={`${moments[moment].name}. ${story(moment)}`}
        onMove={(next) => {
          goTo(next);
          setSaid("");
        }}
      />

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <Button
          disabled={last === 0}
          className="min-w-24"
          onClick={() => {
            if (isPlaying) {
              const stopped = stop();
              setSaid(`Stopped at ${moments[stopped].name}. ${story(stopped)}`);
            } else start();
          }}
        >
          {isOver ? (
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M4 4.5v5h5M4.6 9.5a8 8 0 1 1-.4 4.5" />
            </svg>
          ) : (
            <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d={isPlaying ? "M7 5h3.5v14H7zM13.5 5H17v14h-3.5z" : "M8 5.2v13.6a.8.8 0 0 0 1.2.7l10.6-6.8a.8.8 0 0 0 0-1.4L9.2 4.5a.8.8 0 0 0-1.2.7Z"} />
            </svg>
          )}
          {isPlaying ? "Stop" : isOver ? "Replay" : "Play"}
        </Button>
        {nextTurn && (
          <Button
            variant="secondary"
            onClick={() => {
              goTo(nextTurn.at);
              setSaid(`${moments[nextTurn.at].name}. ${story(nextTurn.at)}`);
            }}
          >
            Next change
          </Button>
        )}
        <SegmentedControl aria-label="Speed" value={speed} onValueChange={setSpeed} options={speeds} className="@lg:ml-auto @max-lg:w-full" />
      </div>
      <ChartTable
        caption={`${title}, ${unit}`}
        head={["Name", ...moments.map(({ name }) => name)]}
        rows={series.map(({ name, values }) => [name, ...moments.map((_, index) => (values[index] == null ? "No number" : write(values[index])))])}
      />
    </Card>
  );
}

/** What shows while there are no numbers: loading, a problem, or nothing yet. */
function Without({ title, loading, failed, onRetry }: Pick<ChartReplayProps, "title" | "loading" | "failed" | "onRetry">) {
  return (
    <Card aria-busy={loading} className="@container w-full max-w-3xl gap-0 p-4 @lg:p-5">
      <h2 className="text-lg leading-7 font-semibold">{title}</h2>
      {loading ? (
        <>
          <span role="status" className="sr-only">
            Loading the numbers
          </span>
          <Skeleton className="mt-3 h-3.5 w-3/5" />
          <div className="mt-12 flex flex-col gap-5">
            {[92, 80, 71, 58, 44, 30].map((width) => (
              <Skeleton key={width} className="h-5" style={{ width: `${width}%` }} />
            ))}
          </div>
          <Skeleton className="mt-9 h-28 rounded-lg opacity-60" />
        </>
      ) : (
        <EmptyState
          kind={failed ? "error" : "first"}
          title={failed ? "The numbers did not load" : "No numbers yet"}
          description={failed ? "Check your connection and try again." : "You can play them after the first month."}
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
