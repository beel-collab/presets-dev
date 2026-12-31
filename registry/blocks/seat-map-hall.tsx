"use client";

import { type KeyboardEvent, type MouseEvent, type ReactNode, type Ref, type RefObject, useEffect, useImperativeHandle, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Button } from "@/components/presets/button";
import { prefersLessMotion } from "@/components/presets/photo-viewer-motion";
import { groupAt, type Seat, type SeatEvent, type Tone } from "@/components/presets/seat-map-find";
import { cn } from "@/lib/utils";

/** In pixels. Smaller seats are hard to hit, so the first press comes closer instead. */
const smallest = 24;
const large = 36;
/** Below this the seats are only dots, so the map opens larger, at the seats people have. */
const dots = 16;
const widest = 38;
const ease = "cubic-bezier(0.16, 1, 0.3, 1)";

export const tones: Record<Tone, string> = {
  blue: "bg-blue-soft text-blue-ink",
  green: "bg-green-soft text-green-ink",
  orange: "bg-orange-soft text-orange-ink",
  pink: "bg-pink-soft text-pink-ink",
  purple: "bg-purple-soft text-purple-ink",
  teal: "bg-teal-soft text-teal-ink",
  yellow: "bg-yellow-soft text-yellow-ink",
};

export interface HallHandle {
  /** Moves the map to these seats, when only a part of it can be seen. */
  show: (seats: Seat[]) => void;
}

interface SeatHallProps {
  ref: Ref<HallHandle>;
  event: SeatEvent;
  seats: Seat[];
  chosen: Seat[];
  /** The seat under the pointer or with the focus. */
  at?: Seat;
  /** The area people look for. The others step back. */
  area: string;
  /** How many seats one press takes. */
  count: number;
  /** While the seats are held, the map only shows them. */
  locked: boolean;
  money: (amount: number) => string;
  onPress: (seat: Seat) => void;
  onLook: (seat?: Seat) => void;
  /** What the colors mean. It stands below the map, beside the button for the size. */
  children: ReactNode;
}

export function SeatHall({ ref, event, seats, chosen, at, area, count, locked, money, onPress, onLook, children }: SeatHallProps) {
  const [zoomed, setZoomed] = useState(false);
  const box = useRef<HTMLDivElement>(null);
  const room = useRef<HTMLDivElement>(null);
  /** Where the room was before it changed its size, and the point people want to see. */
  const before = useRef<{ rect?: DOMRect; x: number; y: number }>(undefined);

  const { rows, left, right, bottom } = useMemo(() => {
    const rows = event.rows.map((row, index) => ({ ...row, seats: seats.filter((seat) => seat.rowIndex === index) }));
    return { rows, left: Math.min(...seats.map(({ x }) => x)), right: Math.max(...seats.map(({ x }) => x)), bottom: Math.max(...seats.map(({ y }) => y)) };
  }, [event.rows, seats]);
  const isHall = Boolean(event.curve);
  const top = isHall ? 4 : 2.8;
  // Room for the row names at both sides.
  const size = { width: right - left + 1 + 2.4, height: bottom + top + 0.9 };
  const part = (length: number, all: number) => `${((length / all) * 100).toFixed(3)}%`;
  const place = (x: number, y: number) => ({ left: part(x - left + 1.7, size.width), top: part(y + top, size.height) });

  const free = seats.filter(({ isTaken }) => !isTaken);
  // One seat can be reached with Tab: the last one people were on, or the first one they have.
  const stop = [at, chosen[0], free[0]].find((seat) => seat && free.some(({ id }) => id === seat.id));
  const preview = at && !locked && !chosen.some(({ id }) => id === at.id) ? groupAt(free, at, count) : [];
  const areas = new Map(event.areas.map((one) => [one.id, one]));

  const center = chosen[0] ?? seats[Math.floor(seats.length / 2)];
  const middle = { x: (center.x - left + 1.7) / size.width, y: (center.y + top) / size.height };

  function change(next: boolean, x: number, y: number) {
    before.current = { rect: room.current!.getBoundingClientRect(), x, y };
    setZoomed(next);
  }

  // The room gets its new size at once, and then it looks as if it grows from where it was.
  useLayoutEffect(() => {
    const [element, view, old] = [room.current!, box.current!, before.current];
    before.current = undefined;
    if (!old) return;
    view.scrollTo({ left: old.x * element.offsetWidth - view.clientWidth / 2, top: old.y * element.offsetHeight - view.clientHeight / 2, behavior: "instant" });
    if (!old.rect || prefersLessMotion()) return;
    const now = element.getBoundingClientRect();
    const from = `translate(${old.rect.left - now.left}px, ${old.rect.top - now.top}px) scale(${old.rect.width / now.width})`;
    element.animate([{ transform: from }, { transform: "none" }], { duration: 380, easing: ease });
  }, [zoomed]);

  // After the one above, so that one does not use up the point too early.
  useLayoutEffect(() => {
    const width = room.current!.offsetWidth;
    if (!width || width / size.width >= dots) return;
    before.current = middle;
    setZoomed(true);
    // Only when it opens. Later people decide.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useImperativeHandle(ref, () => ({
    show: (group) => {
      const view = box.current!;
      const marks = group.map(({ id }) => view.querySelector<HTMLElement>(`[data-seat="${CSS.escape(id)}"]`)!);
      const x = marks.reduce((sum, mark) => sum + mark.offsetLeft, 0) / marks.length;
      const y = marks.reduce((sum, mark) => sum + mark.offsetTop, 0) / marks.length;
      view.scrollTo({ left: x - view.clientWidth / 2, top: y - view.clientHeight / 2, behavior: prefersLessMotion() ? "instant" : "smooth" });
    },
  }));

  const seatOf = (target: EventTarget) => {
    const id = (target as Element).closest<HTMLElement>("[data-seat]")?.dataset.seat;
    return free.find((seat) => seat.id === id);
  };

  function press(event: MouseEvent<HTMLDivElement>) {
    const unit = room.current!.offsetWidth / size.width;
    // Seats this small are hard to hit, so the first press comes closer to that place.
    if (unit < smallest && event.detail > 0) {
      const rect = room.current!.getBoundingClientRect();
      return change(true, (event.clientX - rect.left) / rect.width, (event.clientY - rect.top) / rect.height);
    }
    const seat = seatOf(event.target);
    if (seat) onPress(seat);
  }

  function keys(event: KeyboardEvent<HTMLDivElement>) {
    const from = seatOf(event.target);
    if (!from) return;
    if (event.key === "Enter" || event.key === " ") {
      event.preventDefault();
      return onPress(from);
    }
    const inRow = free.filter(({ rowIndex }) => rowIndex === from.rowIndex);
    const index = inRow.indexOf(from);
    /** The free seat that is closest to this one in the next row that has one. */
    const inRowAt = (step: number) => {
      const next = free.filter(({ rowIndex }) => (rowIndex - from.rowIndex) * step > 0).sort((a, b) => (a.rowIndex - b.rowIndex) * step || Math.abs(a.x - from.x) - Math.abs(b.x - from.x));
      return next[0];
    };
    const goals: Record<string, () => Seat | undefined> = {
      ArrowLeft: () => inRow[index - 1],
      ArrowRight: () => inRow[index + 1],
      ArrowUp: () => inRowAt(-1),
      ArrowDown: () => inRowAt(1),
      Home: () => (event.ctrlKey ? free[0] : inRow[0]),
      End: () => (event.ctrlKey ? free.at(-1) : inRow.at(-1)),
    };
    if (!goals[event.key]) return;
    event.preventDefault();
    const goal = goals[event.key]();
    if (goal) box.current!.querySelector<HTMLElement>(`[data-seat="${CSS.escape(goal.id)}"]`)?.focus();
  }

  const shape = { aspectRatio: `${size.width} / ${size.height.toFixed(3)}`, maxWidth: size.width * widest };

  return (
    <>
      <div className="relative rounded-2xl bg-muted">
        {/* Keeps the height, while the room inside gets larger. */}
        <div style={shape} className="mx-auto min-h-88" />
        <div ref={box} className="absolute inset-0 flex overflow-auto rounded-[inherit]">
          <div
            ref={room}
            style={{ ...shape, ...(zoomed && { width: size.width * large, maxWidth: "none" }) }}
            className="relative m-auto w-full shrink-0 origin-top-left"
          >
            <Front label={event.front} isHall={isHall} width={size.width} height={size.height} />
            <div
              role="grid"
              aria-label="Seats"
              aria-multiselectable="true"
              inert={locked}
              onClick={press}
              onKeyDown={keys}
              onPointerOver={(event) => event.pointerType === "mouse" && onLook(seatOf(event.target))}
              onPointerLeave={(event) => event.pointerType === "mouse" && onLook()}
              onFocus={(event) => event.target.matches(":focus-visible") && onLook(seatOf(event.target))}
              onBlur={() => onLook()}
              className="absolute inset-0"
            >
              {rows.map((row, index) => {
                const [first, last] = [row.seats[0], row.seats[row.seats.length - 1]];
                const { name, price, tone } = areas.get(row.area)!;
                return (
                  <div key={row.name} role="row" aria-rowindex={index + 1} aria-label={`Row ${row.name}, ${name}, ${money(price)}`}>
                    {[first.x - 1.15, last.x + 1.15].map((x, side) => (
                      <span key={side} aria-hidden="true" style={place(x, side ? last.y : first.y)} className={cn("absolute -translate-1/2 text-xs text-muted-foreground tabular-nums", zoomed && !side && "hidden")}>
                        {row.name}
                      </span>
                    ))}
                    {row.seats.map((seat) => {
                      const isChosen = chosen.some(({ id }) => id === seat.id);
                      const isNext = preview.some(({ id }) => id === seat.id);
                      return (
                        <div
                          key={seat.id}
                          role="gridcell"
                          data-seat={seat.id}
                          tabIndex={seat.id === stop?.id ? 0 : -1}
                          aria-selected={isChosen}
                          aria-disabled={seat.isTaken || undefined}
                          aria-label={[`Row ${seat.row}, seat ${seat.number}`, seat.isTaken ? "taken" : `${name}, ${money(price)}`, seat.isWheelchair && "wheelchair place", seat.isByAisle && "by the aisle"].filter(Boolean).join(", ")}
                          style={{ ...place(seat.x, seat.y), width: part(1, size.width), rotate: `${seat.turn}deg` }}
                          className={cn("group/seat @container absolute aspect-square -translate-1/2 outline-none", !seat.isTaken && !locked && "cursor-pointer")}
                        >
                          <span
                            className={cn(
                              "absolute inset-[6%] grid place-items-center rounded-[28%] text-xs leading-none font-semibold tabular-nums transition-[background-color,color,scale,opacity] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none",
                              // The back of the chair. Taken seats have none.
                              "after:absolute after:inset-x-[12%] after:bottom-[5%] after:h-[11%] after:rounded-full after:bg-current",
                              tones[tone],
                              seat.isTaken && "scale-75 bg-foreground/10 after:hidden",
                              !seat.isTaken && !isChosen && ((area && seat.area !== area) || locked) && "opacity-35",
                              isNext && "scale-110 ring-2 ring-foreground",
                              isChosen && "scale-110 bg-primary text-primary-foreground",
                              "group-focus-visible/seat:outline-2 group-focus-visible/seat:outline-offset-3 group-focus-visible/seat:outline-ring",
                            )}
                          >
                            {seat.isWheelchair ? (
                              <svg viewBox="0 0 24 24" className="w-[62%]" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                                <path d="M11 4.5h.01M11 8v5h5l3 5M11 10.5h4M8.5 11.6a4.7 4.7 0 1 0 5.6 6.4" />
                              </svg>
                            ) : (
                              (isChosen || (zoomed && !seat.isTaken)) && <span aria-hidden="true" className="hidden @[1.4rem]:block">{seat.number}</span>
                            )}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                );
              })}
            </div>
            {zoomed && <RowNames box={box} rows={rows} left={left} heightOf={(y) => part(y + top, size.height)} />}
          </div>
        </div>
        {zoomed && <FrontEdge box={box} label={event.front} isHall={isHall} />}
      </div>
      <div className="mt-3 flex flex-wrap items-center justify-between gap-x-4 gap-y-2">
        {children}
        <Button variant="secondary" size="sm" className="pointer-coarse:h-10" onClick={() => change(!zoomed, middle.x, middle.y)}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <path d={zoomed ? "M8 11h6M20 20l-4-4M18 11a7 7 0 1 1-14 0 7 7 0 0 1 14 0" : "M11 8v6M8 11h6M20 20l-4-4M18 11a7 7 0 1 1-14 0 7 7 0 0 1 14 0"} />
          </svg>
          {zoomed ? "Show all seats" : "Show larger"}
        </Button>
      </div>
    </>
  );
}

/** Says where the front is, when the large map is so far down that people do not see it. */
function FrontEdge({ box, label, isHall }: { box: RefObject<HTMLDivElement | null>; label: string; isHall: boolean }) {
  const [isAway, setIsAway] = useState(false);
  useEffect(() => {
    const view = box.current!;
    const read = () => setIsAway(view.scrollTop > large * 1.7);
    read();
    view.addEventListener("scroll", read, { passive: true });
    return () => view.removeEventListener("scroll", read);
  }, [box]);

  return (
    <p
      aria-hidden="true"
      className={cn(
        "pointer-events-none absolute inset-x-0 top-0 flex h-7 items-center justify-center gap-1.5 rounded-t-[inherit] text-xs font-semibold transition-opacity duration-200 motion-reduce:transition-none",
        isHall ? "bg-orange-soft text-orange-ink" : "border-b bg-background text-muted-foreground",
        !isAway && "opacity-0",
      )}
    >
      <svg viewBox="0 0 24 24" className="size-3.5" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round">
        <path d="M12 19V5M6 11l6-6 6 6" />
      </svg>
      {label}
    </p>
  );
}

/** The row names of the large map. They stay at the left edge, next to the seats people see there. */
function RowNames({ box, rows, left, heightOf }: { box: RefObject<HTMLDivElement | null>; rows: { name: string; seats: Seat[] }[]; left: number; heightOf: (y: number) => string }) {
  const [edge, setEdge] = useState(left);
  useEffect(() => {
    const view = box.current!;
    const read = () => setEdge(Math.round(view.scrollLeft / large + left));
    read();
    view.addEventListener("scroll", read, { passive: true });
    return () => view.removeEventListener("scroll", read);
  }, [box, left]);

  return (
    <div aria-hidden="true" className="pointer-events-none absolute inset-0">
      <div className="sticky left-0 h-full w-7 bg-muted">
        {rows.map(({ name, seats }) => {
          // The rows are bent, so the height comes from the seat that is closest.
          const { y } = seats.reduce((best, seat) => (Math.abs(seat.x - edge) < Math.abs(best.x - edge) ? seat : best));
          return (
            <span key={name} style={{ top: heightOf(y) }} className="absolute inset-x-0 -translate-y-1/2 text-center text-xs font-semibold tabular-nums">
              {name}
            </span>
          );
        })}
      </div>
    </div>
  );
}

/** What is at the front: a stage, or the nose of a train or a plane. */
function Front({ label, isHall, width, height }: { label: string; isHall: boolean; width: number; height: number }) {
  const middle = width / 2;
  return (
    <>
      <svg viewBox={`0 0 ${width} ${height}`} className="absolute inset-0 size-full" aria-hidden="true">
        {isHall ? (
          <>
            <path d={`M${middle - 7.4} 0.7H${middle + 7.4}L${middle + 6.6} 1.7Q${middle} 3.3 ${middle - 6.6} 1.7z`} className="fill-orange-soft" />
            <path d={`M${middle + 6.6} 1.7Q${middle} 3.3 ${middle - 6.6} 1.7`} className="fill-none stroke-orange-ink/60" strokeWidth="0.12" strokeLinecap="round" />
          </>
        ) : (
          <path d={`M0.35 ${height}V2.4Q0.35 0.5 2.4 0.4H${width - 2.4}Q${width - 0.35} 0.5 ${width - 0.35} 2.4V${height}`} className="fill-background stroke-border" strokeWidth="0.06" />
        )}
      </svg>
      <span style={{ top: `${(((isHall ? 1.6 : 1.3) / height) * 100).toFixed(3)}%` }} className={cn("absolute inset-x-0 -translate-y-1/2 text-center text-xs font-semibold", isHall ? "text-orange-ink" : "text-muted-foreground")}>
        {label}
      </span>
    </>
  );
}
