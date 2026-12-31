"use client";

import { useLayoutEffect, useRef, useState } from "react";
import { seriesFill, useTween } from "@/components/presets/chart-parts";
import type { Level, Part, Piece } from "@/components/presets/revenue-explorer-sums";
import { cn } from "@/lib/utils";

const tones = [1, 0.7, 0.5, 0.34, 0.22, 0.13];
const easing = "cubic-bezier(0.16,1,0.3,1)";

/** The first bar has a color for each part. Everything that comes out of a part keeps its color, from strong to light. */
export function lookOf(place: number | undefined, color: number | undefined) {
  if (place === undefined) return { className: "bg-input" };
  return color === undefined ? { className: seriesFill(place) } : { className: seriesFill(color), style: { opacity: tones[place] } };
}

interface LevelsProps {
  levels: Level[];
  /** The color of the part that is open in the first bar. */
  color?: number;
  pointed?: string;
  onPoint: (name?: string) => void;
  /** Opens a part of a bar. In a bar further up, it takes the place of the part that is open there. */
  onOpen: (level: number, name: string) => void;
  /** The bar that people just opened. It is the only one that moves in. */
  grown?: number;
  /** There is one more way to split the last bar. */
  canOpen: boolean;
  write: (value: number) => string;
  writeShare: (part: Pick<Part, "share" | "now">) => string;
}

/** One bar for each step. The part that was pressed fans out into the next bar, so people see where they are in the whole. */
export function Levels({ levels, color, ...props }: LevelsProps) {
  return (
    <div>
      {levels.map((level, index) => (
        <Bar key={index} index={index} level={level} above={levels[index - 1]} isLast={index === levels.length - 1} color={index ? color : undefined} fan={color} {...props} />
      ))}
    </div>
  );
}

interface BarProps extends Omit<LevelsProps, "levels"> {
  index: number;
  level: Level;
  above?: Level;
  isLast: boolean;
  fan?: number;
}

function Bar({ index, level, above, isLast, color, fan, pointed, onPoint, onOpen, grown, canOpen, write, writeShare }: BarProps) {
  const row = useRef<HTMLDivElement>(null);
  const flare = useRef<HTMLDivElement>(null);
  const from = above?.pieces.find(({ name }) => name === above.open);
  const start = useRef(grown === index ? from : undefined);

  // The bar starts as the part that was pressed, and spreads out while it moves down.
  useLayoutEffect(() => {
    if (!start.current || !row.current || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const { start: x, width } = start.current;
    const timing: KeyframeAnimationOptions = { duration: 420, easing };
    const running = [
      row.current.animate([{ transform: `translateY(-3.5rem) translateX(${x}%) scaleX(${width / 100})` }, { transform: "none" }], timing),
      flare.current?.animate([{ clipPath: "inset(0 0 100% 0)" }, { clipPath: "inset(0)" }], timing),
      ...[...row.current.querySelectorAll("[data-words]")].map((words) => words.animate([{ opacity: 0 }, { opacity: 0, offset: 0.4 }, { opacity: 1 }], timing)),
    ];
    return () => running.forEach((animation) => animation?.cancel());
  }, []);

  // The names that found no room at their piece. Each one gets its own row, and ends at the thin line that leads to its piece.
  const [apart, setApart] = useState("");
  useLayoutEffect(() => {
    const element = row.current;
    if (!element) return;
    const read = () =>
      setApart(
        [...element.querySelectorAll<HTMLElement>("[data-words]")]
          .flatMap(({ children: [first, words] }, place) => ((words as HTMLElement).offsetTop > (first as HTMLElement).offsetTop ? [place] : []))
          .join(),
      );
    read();
    const watch = new ResizeObserver(read);
    watch.observe(element);
    return () => watch.disconnect();
  }, [level]);
  const places = apart ? apart.split(",").map(Number) : [];
  const names = places.length > 0 && (
    <p aria-hidden="true" className={cn("flex text-end text-xs leading-5", isLast ? "mt-0.5 flex-col" : "mb-0.5 flex-col-reverse")}>
      {places.map(
        (place) =>
          level.pieces[place] && (
            <span key={place} className="pe-1.5 whitespace-nowrap text-muted-foreground tabular-nums" style={{ marginInlineEnd: `${100 - level.pieces[place].start - level.pieces[place].width / 2}%` }}>
              <span className={cn(isLast && "font-medium text-foreground")}>{level.pieces[place].name}</span> {writeShare(level.pieces[place])}
            </span>
          ),
      )}
    </p>
  );

  return (
    <div className={cn("relative", from && "pt-9")}>
      {from && (
        <div ref={flare} aria-hidden="true" className={cn("absolute inset-x-0 top-0", isLast && "h-9")} style={isLast ? undefined : { height: `calc(4.875rem + ${places.length ? places.length * 1.25 + 0.125 : 0}rem)` }}>
          <Fan from={from} color={fan ?? 0} />
        </div>
      )}
      {!isLast && names}
      <div ref={row} role="group" aria-label={`Split by ${level.by.toLowerCase()}`} className="relative flex origin-left">
        {level.pieces.map((piece, place) => {
          const isOpen = piece.name === level.open;
          const canPress = !piece.isRest && !isOpen && (!isLast || canOpen);
          const Tag = canPress ? "button" : "div";
          const look = lookOf(piece.isRest ? undefined : place, color);
          return (
            <Tag
              key={piece.name}
              {...(canPress && {
                type: "button" as const,
                onClick: () => onOpen(index, piece.name),
                "aria-label": `${piece.name} ${writeShare(piece)}, ${write(piece.now)}`,
                // The list below has the same buttons for the keyboard.
                tabIndex: isLast ? -1 : 0,
              })}
              onPointerEnter={() => isLast && !piece.isRest && onPoint(piece.name)}
              onPointerLeave={() => isLast && onPoint(undefined)}
              title={`${piece.name}, ${write(piece.now)}`}
              className={cn("group relative flex min-w-0 flex-col rounded-sm px-px text-left outline-ring transition-opacity duration-150 focus-visible:outline-2 motion-reduce:transition-none", canPress && "cursor-pointer", isLast && pointed !== undefined && pointed !== piece.name && "opacity-40")}
              style={{ width: `${piece.width}%` }}
            >
              {/* A name that does not fit wraps below the edge, so no name is cut. */}
              <span data-words="" className={cn("flex h-9 flex-wrap overflow-hidden text-xs leading-4.5", isLast ? "order-last mt-1.5" : "mb-1.5", from && !isLast && "pl-1.5")}>
                <span className="h-9 w-px" />
                <span className="pr-1.5 whitespace-nowrap">
                  <span className={cn("block", isOpen || isLast ? "font-medium" : "text-muted-foreground group-hover:text-foreground")}>{piece.name}</span>{" "}
                  <span className="block text-muted-foreground tabular-nums">{writeShare(piece)}</span>
                </span>
              </span>
              {places.includes(place) && <span className={cn("absolute left-1/2 w-px bg-muted-foreground/50", isLast ? "top-13" : "bottom-6")} style={{ height: `${3.25 + places.indexOf(place) * 1.25}rem` }} />}
              <span className={cn("relative block overflow-hidden rounded-sm transition-[height] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none", isLast ? "h-12" : "h-5", isOpen && "rounded-b-none")}>
                <span className={cn("absolute inset-0 transition-[opacity,background-color] duration-300 motion-reduce:transition-none", isLast || isOpen ? look.className : "bg-secondary group-hover:bg-input")} style={isLast || isOpen ? look.style : undefined} />
              </span>
            </Tag>
          );
        })}
      </div>
      {isLast && names}
    </div>
  );
}

/** The shape between a part and the bar that comes out of it. It slides along when another part is opened. */
function Fan({ from, color }: { from: Piece; color: number }) {
  const { left, right } = useTween({ left: from.start, right: from.start + from.width });
  return (
    <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="size-full px-px">
      <path d={`M${left} 0C${left} 55 0 45 0 100H100C100 45 ${right} 55 ${right} 0Z`} className={cn(fills[color % fills.length], "opacity-16")} />
    </svg>
  );
}
const fills = ["fill-chart-1", "fill-chart-2", "fill-chart-3", "fill-chart-4", "fill-chart-5", "fill-chart-6"];
