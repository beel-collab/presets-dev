"use client";

import { type ComponentProps, createContext, type CSSProperties, type ReactNode, use, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/presets/dropdown-menu";
import { cn } from "@/lib/utils";

type Side = "start" | "end";

export interface SwipeAction {
  label: string;
  /** A small svg. */
  icon: ReactNode;
  tone?: "gray" | "blue" | "green" | "yellow" | "red";
  /** The row stays, such as after "Mark as read". Without it the row leaves the list. */
  keepsRow?: boolean;
  /** Called after the row has left. When it returns a promise that fails, the row comes back. */
  onAction: () => unknown;
}

interface List {
  open: { id: string; side: Side } | null;
  setOpen: (open: List["open"]) => void;
  /** Rows that come later grow into their place. */
  isReady: () => boolean;
}

const ListContext = createContext<List | null>(null);
const useBrowserLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

/** The width of one action, in pixels. */
const cell = 68;
const tones = {
  gray: ["bg-secondary text-foreground", "bg-foreground text-background"],
  blue: ["bg-blue-soft text-blue-ink", "bg-blue-ink text-blue-soft"],
  green: ["bg-green-soft text-green-ink", "bg-green-ink text-green-soft"],
  yellow: ["bg-yellow-soft text-yellow-ink", "bg-yellow-ink text-yellow-soft"],
  red: ["bg-red-soft text-red-ink", "bg-red-ink text-red-soft"],
};
const none: SwipeAction[] = [];
const wait = (time: number) => new Promise((resolve) => setTimeout(resolve, time));
const grow = (item: HTMLElement) => item.animate({ height: ["0px", `${item.offsetHeight}px`], opacity: [0, 1] }, { duration: 250, easing: "cubic-bezier(0.32,0.72,0,1)" });
const isStill = () => matchMedia("(prefers-reduced-motion: reduce)").matches;

/** The list. One row is open at a time. */
export function SwipeActions({ className, ...props }: ComponentProps<"ul">) {
  const [open, setOpen] = useState<List["open"]>(null);
  const readyRef = useRef(false);
  useEffect(() => {
    readyRef.current = true;
  }, []);

  return (
    <ListContext value={{ open, setOpen, isReady: () => readyRef.current }}>
      <ul data-slot="swipe-actions" tabIndex={-1} className={cn("w-full divide-y overflow-clip rounded-xl border border-transparent bg-card shadow-(--shadow-box) outline-hidden", className)} {...props} />
    </ListContext>
  );
}

export interface SwipeActionsRowProps extends Omit<ComponentProps<"li">, "onSelect"> {
  /** Names the row in its menu, such as "Message from Lena Hoff". */
  label: string;
  /** Behind the start of the row. The first one is at the edge, and a long swipe does it. */
  start?: SwipeAction[];
  /** These come over the end of the row, so its start with the name stays in view. The first one is at the edge, and a long swipe does it. */
  end?: SwipeAction[];
  /** Starts open, to show people that the row can move. */
  defaultOpen?: Side;
}

export function SwipeActionsRow({ label, start = none, end = none, defaultOpen, className, children, ...props }: SwipeActionsRowProps) {
  const list = use(ListContext);
  if (!list) throw new Error("Put SwipeActionsRow inside SwipeActions.");
  const { open: openRow, setOpen, isReady } = list;
  const id = useId();
  const rowRef = useRef<HTMLDivElement>(null);
  const [hinted, setHinted] = useState(defaultOpen);
  const [dragging, setDragging] = useState(false);
  /** The action that covers the others, because it will happen or is happening. */
  const [cover, setCover] = useState<{ side: Side; action: SwipeAction } | null>(null);
  const [leaving, setLeaving] = useState(false);
  const swipedRef = useRef(false);
  const dragRef = useRef<{ x: number; y: number; from: number; at: number; flip: number; on: boolean; moves: { x: number; time: number }[] } | null>(null);
  const open = openRow ? (openRow.id === id ? openRow.side : null) : hinted;
  const rest = open === "start" ? start.length * cell : open === "end" ? -end.length * cell : 0;

  useBrowserLayoutEffect(() => {
    const item = rowRef.current!.parentElement!;
    if (isReady() && !isStill()) grow(item);
    // Only when it appears.
  }, []);

  useEffect(() => {
    if (!open) return;
    function close(event: Event) {
      if (event instanceof KeyboardEvent ? event.key !== "Escape" : rowRef.current?.contains(event.target as Node)) return;
      setHinted(undefined);
      setOpen(null);
    }
    addEventListener("pointerdown", close);
    addEventListener("keydown", close);
    return () => {
      removeEventListener("pointerdown", close);
      removeEventListener("keydown", close);
    };
  }, [open, setOpen]);

  function close() {
    setHinted(undefined);
    if (openRow?.id === id) setOpen(null);
  }

  async function run(action: SwipeAction, side: Side, fromMenu = false) {
    close();
    const row = rowRef.current!;
    if (action.keepsRow) {
      row.style.removeProperty("--drag");
      setCover(null);
      return action.onAction();
    }
    const item = row.parentElement!;
    setLeaving(true);
    setCover({ side, action });
    let fold: Animation | undefined;
    if (isStill()) await wait(0);
    else {
      row.style.setProperty("--drag", `${(side === "start" ? 1 : -1) * row.offsetWidth}px`);
      await wait(230);
      fold = item.animate({ height: [`${item.offsetHeight}px`, "0px"] }, { duration: 180, easing: "ease-out", fill: "forwards" });
      await wait(180);
    }
    if (fromMenu || item.contains(document.activeElement)) {
      const near = item.nextElementSibling ?? item.previousElementSibling;
      (near?.querySelector<HTMLElement>("[data-slot=swipe-actions-menu]") ?? item.parentElement)?.focus({ preventScroll: true });
    }
    try {
      await action.onAction();
    } catch {
      fold?.cancel();
      row.style.removeProperty("--drag");
      setLeaving(false);
      setCover(null);
      if (!isStill()) grow(item);
    }
  }

  /** From here on, letting go does the first action. */
  function limit(side: Side) {
    const width = rowRef.current!.offsetWidth;
    return Math.max((side === "start" ? start : end).length * cell + 40, Math.min(width * 0.5, 280));
  }

  function release(time: number) {
    const drag = dragRef.current;
    dragRef.current = null;
    if (!drag?.on) return;
    setDragging(false);
    swipedRef.current = true;
    setTimeout(() => (swipedRef.current = false));
    if (cover) return run(cover.action, cover.side);
    rowRef.current?.style.removeProperty("--drag");
    const [first] = drag.moves;
    const last = drag.moves.at(-1)!;
    const speed = time - last.time < 60 ? ((last.x - first.x) / Math.max(last.time - first.time, 8)) * drag.flip : 0;
    const aim = drag.at + speed * 150;
    const side = aim > 0 ? "start" : "end";
    const actions = side === "start" ? start : end;
    setHinted(undefined);
    if (actions.length && Math.abs(aim) > (actions.length * cell) / 2 && aim * drag.at > 0) setOpen({ id, side });
    else if (openRow?.id === id) setOpen(null);
  }

  const actions = [...start.map((action) => ({ action, side: "start" as const })), ...end.map((action) => ({ action, side: "end" as const }))];

  return (
    <li data-slot="swipe-actions-row" className={cn("overflow-clip", leaving && "pointer-events-none motion-reduce:opacity-50")} {...props}>
      <div
        ref={rowRef}
        style={{ "--rest": `${rest}px` } as CSSProperties}
        className={cn("relative overflow-clip [--flip:1] [--x:var(--drag,var(--rest))] rtl:[--flip:-1]", dragging && "select-none")}
      >
        {(["start", "end"] as const).map((side) => {
          const own = side === "start" ? start : end;
          const covering = cover?.side === side && cover.action;
          const shown = open === side || dragging || leaving;
          return (
            // At the end they come in over the row. At the start the row moves away from them.
            <div key={side} className={cn("pointer-events-none absolute inset-0 transition-[visibility] duration-250", side === "end" && "z-30", !shown && "invisible")}>
              {own.map((action, index) => (
                <div
                  key={action.label}
                  // The whole color can be pressed, not only the button in it.
                  onClick={() => run(action, side)}
                  style={{ zIndex: own.length - index, transform: place(side, (index + 1) / own.length) }}
                  className={cn("pointer-events-auto absolute inset-0 flex cursor-pointer", side === "start" && "justify-end", tones[action.tone ?? "gray"][0], move(dragging))}
                >
                  <button type="button" tabIndex={-1} className="cursor-pointer">
                    <Face action={action} />
                  </button>
                </div>
              ))}
              {own[0] && (
                // Covers the others when a long swipe will do this one.
                <div
                  aria-hidden="true"
                  style={{ transform: place(side, 1) }}
                  className={cn(
                    "pointer-events-none absolute inset-0 z-10 flex [transition:opacity_150ms,transform_250ms_cubic-bezier(0.32,0.72,0,1)] motion-reduce:[transition:none]",
                    dragging && "[transition:opacity_150ms]",
                    side === "start" && "justify-end",
                    tones[(covering || own[0]).tone ?? "gray"][1],
                    !covering && "opacity-0",
                  )}
                >
                  <Face action={covering || own[0]} className={cn("transition-[scale] duration-200 motion-reduce:transition-none", !covering && "scale-80")} />
                </div>
              )}
            </div>
          );
        })}
        <div
          data-slot="swipe-actions-content"
          style={{ transform: `translateX(calc(${end.length ? "max(0px, var(--x))" : "var(--x)"} * var(--flip)))` }}
          className={cn("relative z-20 flex touch-pan-y items-center gap-2 bg-card pe-2", move(dragging), className)}
          onDragStart={(event) => event.preventDefault()}
          onPointerDown={(event) => {
            if (event.pointerType === "mouse" && (event.target as Element).closest("[data-slot=swipe-actions-menu]")) return;
            if (event.button !== 0 || leaving || !event.isPrimary) return;
            const now = new DOMMatrixReadOnly(getComputedStyle(event.currentTarget).transform).m41;
            const flip = getComputedStyle(event.currentTarget).direction === "rtl" ? -1 : 1;
            dragRef.current = { x: event.clientX, y: event.clientY, from: now * flip, at: now * flip, flip, on: false, moves: [] };
          }}
          onPointerMove={(event) => {
            const drag = dragRef.current;
            if (!drag) return;
            const moved = event.clientX - drag.x;
            if (!drag.on) {
              if (Math.abs(event.clientY - drag.y) > 10) dragRef.current = null;
              if (Math.abs(moved) < 6 || Math.abs(moved) < Math.abs(event.clientY - drag.y)) return;
              drag.on = true;
              drag.x = event.clientX;
              event.currentTarget.setPointerCapture(event.pointerId);
              getSelection()?.removeAllRanges();
              setDragging(true);
              return;
            }
            const wanted = drag.from + moved * drag.flip;
            const side = wanted > 0 ? "start" : "end";
            const empty = (side === "start" ? start : end).length === 0;
            drag.at = empty ? Math.sign(wanted) * ((Math.abs(wanted) * 30) / (Math.abs(wanted) + 90)) : wanted;
            drag.moves = [...drag.moves.filter(({ time }) => event.timeStamp - time < 80), { x: event.clientX, time: event.timeStamp }];
            rowRef.current!.style.setProperty("--drag", `${drag.at}px`);
            const far = !empty && Math.abs(wanted) > limit(side);
            if (far !== Boolean(cover)) setCover(far ? { side, action: (side === "start" ? start : end)[0] } : null);
          }}
          onPointerUp={(event) => release(event.timeStamp)}
          onPointerCancel={() => {
            const drag = dragRef.current;
            dragRef.current = null;
            if (!drag?.on) return;
            rowRef.current?.style.removeProperty("--drag");
            setDragging(false);
            setCover(null);
          }}
          onClickCapture={(event) => {
            // The end of a swipe is not a click. A press on an open row closes it.
            if (!open && !swipedRef.current) return;
            event.preventDefault();
            event.stopPropagation();
            if (!swipedRef.current) close();
          }}
        >
          {/* The text makes room for the actions, which also cover the menu. */}
          <div
            style={{ marginInlineEnd: end.length ? `clamp(0px, var(--x) * -1 - 2.5rem, ${end.length * cell}px - 2.5rem)` : undefined }}
            className={cn("min-w-0 flex-1", !dragging && "transition-[margin] duration-250 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none")}
          >
            {children}
          </div>
          <DropdownMenu>
            <DropdownMenuTrigger
              data-slot="swipe-actions-menu"
              aria-label={`Actions for ${label}`}
              // With the keyboard, the open actions would cover it.
              onFocus={() => open === "end" && close()}
              className="grid size-8 pointer-coarse:size-9 shrink-0 cursor-pointer place-items-center rounded-(--radius-button) text-muted-foreground outline-ring transition-colors hover:bg-accent hover:text-foreground focus-visible:outline-2 focus-visible:-outline-offset-2 data-popup-open:bg-accent data-popup-open:text-foreground"
            >
              <svg viewBox="0 0 24 24" className="size-5" fill="currentColor" aria-hidden="true">
                <path d="M5 10.3a1.7 1.7 0 1 0 0 3.4 1.7 1.7 0 0 0 0-3.4Zm7 0a1.7 1.7 0 1 0 0 3.4 1.7 1.7 0 0 0 0-3.4Zm7 0a1.7 1.7 0 1 0 0 3.4 1.7 1.7 0 0 0 0-3.4Z" />
              </svg>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end">
              {actions.map(({ action, side }) => (
                <DropdownMenuItem key={action.label} variant={action.tone === "red" ? "destructive" : "default"} onClick={() => run(action, side, true)}>
                  {action.icon}
                  {action.label}
                </DropdownMenuItem>
              ))}
            </DropdownMenuContent>
          </DropdownMenu>
        </div>
      </div>
    </li>
  );
}

/** Puts a color so that it fills its part of the space the row has left free. */
const place = (side: Side, part: number) =>
  side === "start" ? `translateX(calc((-100% + max(0px, var(--x)) * ${part}) * var(--flip)))` : `translateX(calc((100% - max(0px, var(--x) * -1) * ${part}) * var(--flip)))`;
const move = (dragging: boolean) => (dragging ? "" : "transition-transform duration-250 ease-[cubic-bezier(0.32,0.72,0,1)] motion-reduce:transition-none");

function Face({ action, className }: { action: SwipeAction; className?: string }) {
  return (
    <span style={{ width: cell }} className={cn("flex h-full shrink-0 flex-col items-center justify-center gap-1 text-center text-xs font-medium [&_svg]:size-5", className)}>
      {action.icon}
      {action.label}
    </span>
  );
}
