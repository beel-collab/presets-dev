"use client";

import { type ComponentProps, createContext, type ReactNode, type RefObject, use, useCallback, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Avatar } from "@/components/presets/avatar";
import { Button } from "@/components/presets/button";
import { colorOf, type LivePoint, type LiveSelection, pixelsToPoint, pointToPixels, readSelection, scrollerOf, selectionToBoxes } from "@/components/presets/live-cursors-place";
import { Tooltip, TooltipContent, TooltipProvider, TooltipTrigger } from "@/components/presets/tooltip";
import { cn } from "@/lib/utils";

export type { LivePoint, LiveSelection } from "@/components/presets/live-cursors-place";

export interface LivePerson {
  id: string;
  name: string;
  /** The address of the picture. */
  src?: string;
  /** An AI agent. Its name has a sign of its own. */
  agent?: boolean;
  /** What it is doing, in a few words. Shows next to the pointer. */
  doing?: string;
  /** Where the pointer is. Leave it out when it is not on this page. */
  point?: LivePoint | null;
  selection?: LiveSelection | null;
}

interface Live {
  people: LivePerson[];
  following?: string;
  follow: (id: string | undefined) => void;
  hidden: boolean;
  setHidden: (hidden: boolean) => void;
}
const LiveContext = createContext<Live | null>(null);
function useLive() {
  const live = use(LiveContext);
  if (!live) throw new Error("Put LiveCursorsArea and LiveCursorsBar inside LiveCursors.");
  return live;
}

export interface LiveCursorsProps {
  /** Everybody else who is here. Without yourself. */
  people: LivePerson[];
  /** Called when people start or stop to follow someone. */
  onFollowChange?: (id: string | undefined) => void;
  children: ReactNode;
}

/** Holds who is here, for the bar and the area. */
export function LiveCursors({ people, onFollowChange, children }: LiveCursorsProps) {
  const [wanted, setWanted] = useState<string>();
  const [hidden, setHidden] = useState(false);
  // Someone who left cannot be followed any more.
  const following = people.some(({ id }) => id === wanted) ? wanted : undefined;
  function follow(id: string | undefined) {
    setWanted(id);
    onFollowChange?.(id);
    if (id) setHidden(false);
  }
  return <LiveContext value={{ people, following, follow, hidden, setHidden }}>{children}</LiveContext>;
}

export interface LiveCursorsAreaProps extends ComponentProps<"div"> {
  /** Your own pointer, at most 20 times a second. Null when it leaves. Send it to the others. */
  onPointChange?: (point: LivePoint | null) => void;
  /** The words you selected. Send them to the others. */
  onSelectionChange?: (selection: LiveSelection | null) => void;
}

/** The page the others point at. Mark its parts with data-live, so everybody points at the same words. */
export function LiveCursorsArea({ onPointChange, onSelectionChange, className, children, onPointerMove, onPointerLeave, ...props }: LiveCursorsAreaProps) {
  const { people, following, follow, hidden } = useLive();
  const area = useRef<HTMLDivElement>(null);
  // Goes up when the page got another size, because then all places are new.
  const [layout, setLayout] = useState(0);
  const sent = useRef(0);
  const last = useRef<ReturnType<typeof setTimeout>>(undefined);
  const followed = people.find(({ id }) => id === following);

  useEffect(() => {
    const observer = new ResizeObserver(() => setLayout((count) => count + 1));
    observer.observe(area.current!);
    return () => {
      observer.disconnect();
      clearTimeout(last.current);
    };
  }, []);

  const tellSelection = useRef(onSelectionChange);
  useEffect(() => {
    tellSelection.current = onSelectionChange;
  });
  useEffect(() => {
    let old = "null";
    function tell() {
      const now = area.current && readSelection(area.current);
      if (JSON.stringify(now) === old) return;
      old = JSON.stringify(now);
      tellSelection.current?.(now);
    }
    document.addEventListener("selectionchange", tell);
    return () => document.removeEventListener("selectionchange", tell);
  }, []);

  // Scrolls only when the pointer is about to leave the view, so the page stays calm.
  useEffect(() => {
    if (!followed || !area.current) return;
    const { point, selection } = followed;
    const box = selection && selectionToBoxes(area.current, selection)[0];
    const place = point ? pointToPixels(area.current, point) : box;
    if (!place) return;
    const scroller = scrollerOf(area.current);
    const isPage = scroller === document.documentElement;
    const top = isPage ? 0 : scroller.getBoundingClientRect().top;
    const height = scroller.clientHeight;
    const y = area.current.getBoundingClientRect().top + place.y - top;
    if (y > height * 0.15 && y < height * 0.8) return;
    scroller.scrollBy({ top: y - height * 0.4, behavior: matchMedia("(prefers-reduced-motion: reduce)").matches ? "instant" : "smooth" });
  }, [followed]);

  const stop = () => following && follow(undefined);
  return (
    <div
      ref={area}
      data-slot="live-cursors-area"
      className={cn("relative isolate", className)}
      // Moving by yourself ends the following, like letting go of a hand.
      onWheel={stop}
      onTouchMove={stop}
      onPointerDown={stop}
      onPointerMove={(event) => {
        onPointerMove?.(event);
        if (!onPointChange || event.pointerType === "touch") return;
        const { target, clientX, clientY, timeStamp } = event;
        const send = () => area.current && onPointChange(pixelsToPoint(area.current, target, clientX, clientY));
        clearTimeout(last.current);
        // The last move always arrives, so the pointer does not rest in the wrong place.
        if (timeStamp - sent.current < 50) last.current = setTimeout(send, 50);
        else {
          sent.current = timeStamp;
          send();
        }
      }}
      onPointerLeave={(event) => {
        onPointerLeave?.(event);
        clearTimeout(last.current);
        onPointChange?.(null);
      }}
      {...props}
    >
      {children}
      <div aria-hidden="true" className={cn("pointer-events-none absolute inset-0 z-20 overflow-clip transition-opacity duration-200 select-none motion-reduce:transition-none", hidden && "opacity-0")}>
        {people.map((person) => (
          <Presence key={person.id} person={person} area={area} layout={layout} />
        ))}
      </div>
    </div>
  );
}

/** The pointer and the selected words of one person. */
function Presence({ person: { name, agent, doing, point, selection }, area, layout }: { person: LivePerson; area: RefObject<HTMLDivElement | null>; layout: number }) {
  const pointer = useRef<HTMLDivElement>(null);
  const before = useRef<{ x: number; y: number }>(undefined);
  const [boxes, setBoxes] = useState<ReturnType<typeof selectionToBoxes>>([]);
  const { on, x, y } = point ?? {};
  const [selectedOn, from, to] = [selection?.on, selection?.from, selection?.to];

  useLayoutEffect(() => {
    const element = pointer.current;
    if (!element || !area.current) return;
    const place = x === undefined || y === undefined ? undefined : pointToPixels(area.current, { on, x, y });
    element.style.opacity = place ? "1" : "0";
    if (!place) {
      before.current = undefined;
      return;
    }
    const old = before.current;
    // Small moves follow at once. A long way takes a little longer, so the eye can follow it.
    const time = old ? Math.min(110 + Math.hypot(place.x - old.x, place.y - old.y) * 1.1, 650) : 0;
    element.style.transitionDuration = `${time}ms, 200ms`;
    element.style.translate = `${place.x}px ${place.y}px`;
    // Near an edge the name moves along the pointer, so it stays inside.
    const label = element.lastElementChild as HTMLElement;
    const over = place.x + 14 + label.offsetWidth + 4 - area.current.clientWidth;
    label.style.translate = `${-Math.min(Math.max(over, 0), place.x + 10)}px ${place.y + 42 > area.current.clientHeight ? -44 : 0}px`;
    before.current = place;
  }, [area, on, x, y, layout, name, doing]);

  const measure = useCallback(() => {
    if (area.current) setBoxes(selectedOn === undefined || from === undefined || to === undefined ? [] : selectionToBoxes(area.current, { on: selectedOn, from, to }));
  }, [area, selectedOn, from, to]);
  useEffect(() => {
    // A frame later, when the page has its new size.
    const frame = requestAnimationFrame(measure);
    return () => cancelAnimationFrame(frame);
  }, [measure, layout]);

  return (
    <div style={colorOf(name)}>
      {boxes.map((box, index) => (
        <span
          key={index}
          style={{ left: box.x - 2, top: box.y - 1, width: box.width + 2, height: box.height + 2 }}
          className="absolute rounded-[4px] bg-(--live-ink)/14 shadow-[inset_0_-2px_0_var(--live-ink)] transition-opacity duration-200 motion-reduce:transition-none starting:opacity-0"
        />
      ))}
      {!point && boxes[0] && <Name name={name} agent={agent} doing={doing} style={{ left: boxes[0].x - 2, top: boxes[0].y - 27 }} className="absolute" />}
      <div ref={pointer} className="absolute top-0 left-0 w-max opacity-0 transition-[translate,opacity] ease-[cubic-bezier(0.25,0.6,0.3,1)] motion-reduce:transition-none">
        <svg viewBox="0 0 24 24" className="absolute -top-0.5 -left-0.5 size-5 overflow-visible fill-(--live-ink) stroke-background drop-shadow-sm" strokeWidth="2" strokeLinejoin="round">
          <path d="M3 2.5 20.5 9.5 12.5 12.5 9.5 20.5Z" />
        </svg>
        <Name name={name} agent={agent} doing={doing} className="mt-4 ms-3.5" />
      </div>
    </div>
  );
}

function Name({ name, agent, doing, className, ...props }: Pick<LivePerson, "name" | "agent" | "doing"> & ComponentProps<"span">) {
  return (
    <span className={cn("flex h-6 max-w-64 items-center gap-1 rounded-full bg-(--live-soft) px-2.5 text-xs font-medium whitespace-nowrap text-(--live-ink) shadow-sm", className)} {...props}>
      {agent && (
        <svg viewBox="0 0 24 24" fill="currentColor" className="-ms-0.5 size-3.5 shrink-0">
          <path d="M12 2.5c1 5.5 4 8.5 9.5 9.5-5.5 1-8.5 4-9.5 9.5-1-5.5-4-8.5-9.5-9.5 5.5-1 8.5-4 9.5-9.5Z" />
        </svg>
      )}
      <span className="shrink-0">{name}</span>
      {doing && <span className="truncate font-normal">{doing}</span>}
    </span>
  );
}

export interface LiveCursorsBarProps extends ComponentProps<"div"> {
  /** How many to show before the number. */
  max?: number;
}

/** Who is here. Press someone to follow them, or hide all pointers to read in peace. */
export function LiveCursorsBar({ max = 5, className, ...props }: LiveCursorsBarProps) {
  const { people, following, follow, hidden, setHidden } = useLive();
  const followed = people.find(({ id }) => id === following);
  const shown = people.slice(0, max);
  // The one you follow is always in the row.
  if (followed && !shown.includes(followed)) shown[shown.length - 1] = followed;
  return (
    <div data-slot="live-cursors-bar" className={cn("flex min-h-9 min-w-0 items-center gap-1.5 text-sm", className)} {...props}>
      {followed && (
        <span
          style={colorOf(followed.name)}
          className="flex min-w-0 items-center gap-1 rounded-full bg-(--live-soft) py-0.5 ps-3 pe-0.5 text-xs font-medium text-(--live-ink) transition-opacity duration-200 motion-reduce:transition-none starting:opacity-0"
        >
          <span className="truncate">Following {followed.name}</span>
          <Button size="sm" variant="ghost" className="h-7 rounded-full px-2.5" onClick={() => follow(undefined)}>
            Stop
          </Button>
        </span>
      )}
      <TooltipProvider delay={300}>
        <ul aria-label="Here now" className="flex shrink-0 items-center gap-0.5">
          {shown.map(({ id, name, src, agent, doing }) => (
            <li key={id}>
              <Tooltip>
                <TooltipTrigger
                  aria-pressed={following === id}
                  onClick={() => follow(following === id ? undefined : id)}
                  style={colorOf(name)}
                  className="relative grid size-8 pointer-coarse:size-9 cursor-pointer place-items-center rounded-full border-2 border-transparent outline-ring transition-[border-color,scale] focus-visible:outline-2 active:scale-95 aria-pressed:border-(--live-ink) motion-reduce:transition-none"
                >
                  <span className="sr-only">{`Follow ${name}${agent ? ", an agent" : ""}`}</span>
                  <Avatar name={name} src={src} size="sm" aria-hidden="true" />
                  {agent && (
                    <svg viewBox="0 0 24 24" aria-hidden="true" className="absolute end-0 bottom-0 size-3.5 rounded-full bg-background fill-(--live-ink) p-px">
                      <path d="M12 2.5c1 5.5 4 8.5 9.5 9.5-5.5 1-8.5 4-9.5 9.5-1-5.5-4-8.5-9.5-9.5 5.5-1 8.5-4 9.5-9.5Z" />
                    </svg>
                  )}
                </TooltipTrigger>
                <TooltipContent>{doing ? `${name}: ${doing}` : following === id ? `Stop following ${name}` : `Follow ${name}`}</TooltipContent>
              </Tooltip>
            </li>
          ))}
          {people.length > shown.length && <li className="px-1 text-xs text-muted-foreground tabular-nums">+{people.length - shown.length}</li>}
        </ul>
      </TooltipProvider>
      <Button
        size="sm"
        variant="ghost"
        aria-label="Hide pointers"
        aria-pressed={hidden}
        disabled={people.length === 0}
        className="gap-1.5 px-2.5"
        onClick={() => {
          setHidden(!hidden);
          if (following) follow(undefined);
        }}
      >
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M5 4.5 18.5 10 12.5 12.5 10 18.5Z" />
          {hidden && <path d="M3 21 21 3" />}
        </svg>
        Pointers
      </Button>
    </div>
  );
}
