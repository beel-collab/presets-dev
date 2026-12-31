"use client";

import { type ComponentProps, type KeyboardEvent, type ReactNode, useId, useState } from "react";
import { Avatar } from "@/components/presets/avatar";
import { Badge } from "@/components/presets/badge";
import { seriesLine } from "@/components/presets/chart-parts";
import { getLanes, type Way } from "@/components/presets/commit-graph-lanes";
import { cn } from "@/lib/utils";

const words = { joins: (title: string) => `Merge, brings in ${title}`, more: "older changes", tag: "Tag", empty: "No changes yet" };

export interface Commit {
  /** The whole hash. Its first seven letters show. */
  id: string;
  title: string;
  /** The ids of the changes before this one. A merge has two, and the first is the branch it went into. */
  parents: string[];
  author?: { name: string; src?: string };
  /** When it was, such as "2 hours ago". Can also be a TimeAgo. */
  time?: ReactNode;
  /** Branches that end here. */
  branches?: string[];
  /** Tags on this change, such as "v2.4". */
  tags?: string[];
}

export interface CommitGraphProps extends Omit<ComponentProps<"div">, "children" | "onSelect"> {
  /** What the list is, such as "Changes in agent-runner". Screen readers say it. */
  label: string;
  /** The changes, newest first. */
  commits: Commit[];
  /** The branch that always runs down the left side. */
  trunk?: string;
  /** The id of the change that is open somewhere else on the page. */
  selected?: string;
  /** Lets people choose a change. */
  onSelect?: (id: string) => void;
  /** Your own words, such as for another language. */
  names?: Partial<typeof words>;
}

/** The height of a row in the drawing. On narrow places the rows are taller, and the drawing is pulled along. */
const row = 40;
const lines = "line-clamp-2 min-w-0 text-base leading-snug text-balance @lg:line-clamp-1 @lg:text-sm";
const step = 18;
const x = (lane: number) => 14 + lane * step;
const y = (index: number) => index * row + row / 2;
/** The badge of a branch has the color of its line. */
const badges = ["blue", "orange", "purple", "green", "pink", "teal"] as const;

function draw({ from, to, start, lane, end }: Way, rows: number) {
  const [top, bottom] = [y(from), to === rows ? rows * row : y(to)];
  const [a, b, c] = [x(start), x(lane), x(end)];
  // Straight down in its lane, with a soft bend where it leaves one change and where it reaches the other.
  const bend = row * 0.75;
  let path = `M${a} ${top}`;
  if (a !== b) path += `C${a} ${top + bend * 0.7} ${b} ${top + bend * 0.3} ${b} ${top + bend}`;
  if (b !== c) path += `V${bottom - bend}C${b} ${bottom - bend * 0.3} ${c} ${bottom - bend * 0.7} ${c} ${bottom}`;
  else path += `V${bottom}`;
  return path;
}

export function CommitGraph({ label, commits, trunk = "main", selected, onSelect, names, className, ...props }: CommitGraphProps) {
  const text = { ...words, ...names };
  const fade = useId();
  const [pointed, setPointed] = useState<number>();
  const { places, ways, count } = getLanes(commits, commits.find(({ branches }) => branches?.includes(trunk))?.id);

  if (commits.length === 0) {
    return (
      <div data-slot="commit-graph" className={cn("grid min-h-48 w-full place-items-center text-sm text-muted-foreground", className)} {...props}>
        {text.empty}
      </div>
    );
  }

  const height = commits.length * row;
  const graph = x(count - 1) + 14;
  const line = pointed === undefined ? undefined : places[pointed]?.line;
  const calm = (own: number) => cn("transition-opacity duration-150 motion-reduce:transition-none", line !== undefined && line !== own && "opacity-30");
  const stop = Math.max(commits.findIndex(({ id }) => id === selected), 0);

  /** One stop for the tab key. The arrow keys go through the changes. */
  function move(event: KeyboardEvent<HTMLElement>, index: number) {
    const next = { ArrowDown: index + 1, ArrowUp: index - 1, Home: 0, End: commits.length - 1 }[event.key];
    if (next === undefined) return;
    event.preventDefault();
    event.currentTarget.closest("ol")?.querySelectorAll<HTMLElement>("[data-commit]")[Math.min(Math.max(next, 0), commits.length - 1)]?.focus();
  }

  return (
    <div data-slot="commit-graph" className={cn("@container w-full text-sm", className)} {...props}>
      <div className="relative">
        <svg width={graph} viewBox={`0 0 ${graph} ${height}`} preserveAspectRatio="none" className="pointer-events-none absolute h-full start-0 top-0 z-10 rtl:-scale-x-100" fill="none" aria-hidden="true">
          <defs>
            {/* Lines whose older end is not in the list fade out at the bottom. */}
            <linearGradient id={`${fade} shade`} x2="0" y1={height - row * 0.4} y2={height} gradientUnits="userSpaceOnUse">
              <stop stopColor="white" />
              <stop offset="1" stopColor="white" stopOpacity="0" />
            </linearGradient>
            <mask id={fade} maskUnits="userSpaceOnUse" x="0" y="0" width={graph} height={height}>
              <rect width={graph} height={height} fill={`url(#${fade} shade)`} />
            </mask>
          </defs>
          {/* The first lane is drawn last, so it stays whole where others leave it. */}
          {[...ways].reverse().map((way) => (
            <path key={`${way.from} ${way.to} ${way.lane}`} d={draw(way, commits.length)} mask={way.to === commits.length ? `url(#${fade})` : undefined} strokeWidth="2" strokeLinecap="round" vectorEffect="non-scaling-stroke" className={cn(seriesLine(way.line).tone, calm(way.line))} />
          ))}
          {commits.map(({ id, parents }, index) => {
            const { lane, line: own } = places[index];
            const isMerge = parents.length > 1;
            // The round end of a line without length. It stays round when the rows get taller.
            const dot = { d: `M${x(lane)} ${y(index)}h0`, strokeLinecap: "round", vectorEffect: "non-scaling-stroke" } as const;
            return (
              <g key={id}>
                {/* Hides the line behind a dot that is faded. */}
                <path {...dot} strokeWidth="11" className="stroke-card" />
                <path {...dot} strokeWidth="11" className={cn(seriesLine(own).tone, calm(own))} />
                {isMerge && <path {...dot} strokeWidth="7" className="stroke-card" />}
              </g>
            );
          })}
        </svg>
        <ol aria-label={label}>
          {commits.map((commit, index) => {
            const { id, title, author, time, branches = [], tags = [], parents } = commit;
            const isMerge = parents.length > 1;
            const isOn = selected === id;
            const hasMarks = branches.length > 0 || tags.length > 0;
            const marks = (
              <>
                {branches.map((name) => (
                  <Badge key={name} variant={badges[places[index].line % badges.length]} className="max-w-40 min-w-12 shrink">
                    {name}
                  </Badge>
                ))}
                {tags.map((name) => (
                  <Badge key={name} variant="outline">
                    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d="M12.5 3.5H20.5V11.5L11.5 20.5 3.5 12.5ZM16.5 7.5h.01" />
                    </svg>
                    <span className="sr-only">{text.tag} </span>
                    {name}
                  </Badge>
                ))}
              </>
            );
            return (
              <li
                key={id}
                onPointerEnter={(event) => event.pointerType === "mouse" && setPointed(index)}
                onPointerLeave={() => setPointed(undefined)}
                className={cn("relative flex h-18 items-center gap-3 rounded-md pe-1 @lg:h-10 @lg:pe-3 transition-colors", onSelect && "hover:bg-accent", isOn && "bg-accent")}
                style={{ paddingInlineStart: graph + 4 }}
              >
                <div className="min-w-0 flex-1">
                  <p className="flex min-w-0 items-center gap-2">
                    {onSelect ? (
                      <button
                        type="button"
                        data-commit={id}
                        aria-pressed={isOn}
                        tabIndex={index === stop ? 0 : -1}
                        onClick={() => onSelect(id)}
                        onKeyDown={(event) => move(event, index)}
                        onFocus={(event) => event.currentTarget.matches(":focus-visible") && setPointed(index)}
                        onBlur={() => setPointed(undefined)}
                        // The whole row can be pressed.
                        className={cn("min-w-0 cursor-pointer text-start outline-none after:absolute after:inset-0 after:rounded-md after:outline-ring focus-visible:after:outline-2 focus-visible:after:-outline-offset-2", isMerge ? "text-muted-foreground" : "font-medium")}
                      >
                        <span className={lines}>{title}</span>
                      </button>
                    ) : (
                      <span className={cn(lines, isMerge ? "text-muted-foreground" : "font-medium")}>{title}</span>
                    )}
                    {isMerge && <span className="sr-only">{text.joins(parents.slice(1).map((parent) => commits.find((one) => one.id === parent)?.title ?? text.more).join(", "))}</span>}
                    <span className="flex shrink-0 items-center gap-1.5 @max-lg:hidden">{marks}</span>
                  </p>
                  <p className="mt-1 flex min-w-0 items-center gap-1 text-xs text-muted-foreground @lg:hidden">
                    {hasMarks && <span className="flex max-w-3/4 shrink-0 items-center gap-1 overflow-hidden">{marks}</span>}
                    <span className="flex min-w-0 gap-1 whitespace-nowrap">
                      {author && (
                        <span className="truncate">
                          {/* Next to the marks there is only room for the first name. */}
                          {hasMarks ? (
                            <>
                              <span aria-hidden="true">{author.name.split(" ")[0]}</span>
                              <span className="sr-only">{author.name}</span>
                            </>
                          ) : (
                            author.name
                          )}
                          {time && ","}
                        </span>
                      )}
                      <span className="shrink-0">{time}</span>
                    </span>
                  </p>
                </div>
                <span className="shrink-0 text-muted-foreground tabular-nums @max-lg:hidden">{time}</span>
                {author && <Avatar size="sm" name={author.name} src={author.src} className="@max-lg:hidden" />}
                <code className="shrink-0 font-mono text-xs text-muted-foreground @max-xs:hidden">{id.slice(0, 7)}</code>
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}
