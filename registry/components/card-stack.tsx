"use client";

import { type ComponentProps, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode, useLayoutEffect, useRef, useState } from "react";
import { Button } from "@/components/presets/button";
import { cn } from "@/lib/utils";

export type CardStackChoice = "keep" | "skip";

export interface CardStackProps<Item> extends Omit<ComponentProps<"div">, "children"> {
  /** All cards, the first one on top. Add more at the end when they arrive. */
  items: Item[];
  getKey: (item: Item) => string;
  /** What screen readers call a card. */
  getName: (item: Item) => string;
  /** Draws one card. */
  children: (item: Item) => ReactNode;
  onDecide?: (item: Item, choice: CardStackChoice) => void;
  /** Called with the card that comes back. */
  onUndo?: (item: Item, choice: CardStackChoice) => void;
  keepLabel?: string;
  skipLabel?: string;
  /** What shows when no card is left. It gets the cards people kept. */
  end?: (kept: Item[]) => ReactNode;
  /** What people decide on. */
  label: string;
}

interface Decision {
  key: string;
  choice: CardStackChoice;
}

const still = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const side = (choice: CardStackChoice) => (choice === "keep" ? 1 : -1);

/** A pile of cards to decide on, one after the other. */
export function CardStack<Item>({ items, getKey, getName, children, onDecide, onUndo, keepLabel = "Keep", skipLabel = "Skip", end, label, className, onKeyDown, ...props }: CardStackProps<Item>) {
  const [decisions, setDecisions] = useState<Decision[]>([]);
  // Cards that still fly away. The next one can already be used.
  const [leaving, setLeaving] = useState<Decision[]>([]);
  const [returning, setReturning] = useState<Decision>();
  const [news, setNews] = useState("");
  const pile = useRef<HTMLDivElement>(null);
  const cards = useRef(new Map<string, HTMLElement>());
  const drag = useRef<{ x: number; y: number; at: number; tilt: number; moved: boolean; dx: number; speed: number }>(undefined);

  const wasDrag = useRef(false);

  const decided = new Set(decisions.map(({ key }) => key));
  const left = items.filter((item) => !decided.has(getKey(item)));
  const top = left[0];
  const last = decisions.at(-1);
  const kept = items.filter((item) => decisions.some(({ key, choice }) => choice === "keep" && key === getKey(item)));
  const labels = { keep: keepLabel, skip: skipLabel };

  /** Puts the top card where the finger is. */
  function hold(dx: number, dy: number, tilt: number) {
    const card = top && cards.current.get(getKey(top));
    if (!card) return;
    const part = Math.min(Math.abs(dx) / (card.offsetWidth * 0.3), 1);
    card.style.transform = dx || dy ? `translate(${dx}px, ${dy}px) rotate(${(dx / card.offsetWidth) * 14 * tilt}deg)` : "";
    card.style.setProperty("--keep", dx > 0 ? String(part) : "0");
    card.style.setProperty("--skip", dx < 0 ? String(part) : "0");
    pile.current?.style.setProperty("--pull", String(part));
  }

  function decide(choice: CardStackChoice, speed = 0) {
    if (!top) return;
    const key = getKey(top);
    const card = cards.current.get(key);
    const next = left[1];
    setDecisions([...decisions, { key, choice }]);
    setReturning(undefined);
    setNews(`${labels[choice]}: ${getName(top)}. ${next ? `Next: ${getName(next)}, ${left.length - 1} left` : "That was the last one"}`);
    pile.current?.style.setProperty("--pull", "0");
    // The end takes the place of the last card, so the buttons do not jump.
    if (!next && pile.current) pile.current.style.minHeight = `${pile.current.offsetHeight}px`;
    onDecide?.(top, choice);
    if (!card || still()) return;
    card.style.setProperty(`--${choice}`, "1");
    setLeaving((all) => [...all, { key, choice }]);
    const flight = card.animate(
      [{ transform: getComputedStyle(card).transform }, { opacity: 1, offset: 0.6 }, { transform: `translate(${side(choice) * card.offsetWidth * 1.25}px, 2rem) rotate(${side(choice) * 16}deg)`, opacity: 0 }],
      // A card that was thrown goes on at its own speed.
      { duration: speed > 1 ? 220 : 320, easing: speed ? "cubic-bezier(0.2, 0.6, 0.4, 1)" : "cubic-bezier(0.4, 0, 0.3, 1)", fill: "forwards" },
    );
    const done = () => setLeaving((all) => all.filter((one) => one.key !== key));
    flight.onfinish = done;
    flight.oncancel = done;
  }

  function undo() {
    const item = last && items.find((one) => getKey(one) === last.key);
    if (!item) return;
    setDecisions(decisions.slice(0, -1));
    setReturning(last);
    if (pile.current) pile.current.style.minHeight = "";
    setNews(`Back again: ${getName(item)}`);
    onUndo?.(item, last.choice);
  }

  // A card that comes back takes the way it left, or turns around when it is still flying.
  useLayoutEffect(() => {
    if (!returning) return;
    const { key, choice } = returning;
    const card = cards.current.get(key);
    if (!card) return;
    const flying = card.getAnimations?.().some((animation) => !(animation instanceof CSSTransition));
    const from = flying ? getComputedStyle(card).transform : `translate(${side(choice) * card.offsetWidth * 1.1}px, 2rem) rotate(${side(choice) * 14}deg)`;
    const opacity = flying ? getComputedStyle(card).opacity : 0;
    card.getAnimations?.().forEach((animation) => animation.cancel());
    card.style.transform = "";
    card.style.setProperty("--keep", "0");
    card.style.setProperty("--skip", "0");
    if (!still()) card.animate?.([{ transform: from, opacity }, { opacity: 1, offset: 0.4 }, { transform: "none", opacity: 1 }], { duration: 350, easing: "cubic-bezier(0.16, 1, 0.3, 1)" });
  }, [returning]);

  function press(event: PointerEvent<HTMLDivElement>) {
    wasDrag.current = false;
    if (!top || event.button !== 0 || !event.isPrimary) return;
    const box = event.currentTarget.getBoundingClientRect();
    // Held at the bottom, a card turns the other way, as paper does.
    drag.current = { x: event.clientX, y: event.clientY, at: event.timeStamp, tilt: event.clientY > box.top + box.height * 0.6 ? -1 : 1, moved: false, dx: 0, speed: 0 };
  }
  function move(event: PointerEvent<HTMLDivElement>) {
    const now = drag.current;
    if (!now) return;
    const dx = event.clientX - now.x;
    const dy = event.clientY - now.y;
    if (!now.moved) {
      if (Math.abs(dx) < 6 || Math.abs(dx) < Math.abs(dy)) return;
      now.moved = wasDrag.current = true;
      event.currentTarget.setPointerCapture(event.pointerId);
      pile.current?.setAttribute("data-dragging", "");
    }
    now.speed = (dx - now.dx) / Math.max(event.timeStamp - now.at, 1);
    now.dx = dx;
    now.at = event.timeStamp;
    hold(dx, dy, now.tilt);
  }
  function release(event: PointerEvent<HTMLDivElement>) {
    const now = drag.current;
    drag.current = undefined;
    if (!now?.moved) return;
    pile.current?.removeAttribute("data-dragging");
    // A finger that rested before it let go did not throw.
    const speed = event.timeStamp - now.at > 80 ? 0 : now.speed;
    const far = Math.abs(now.dx) > event.currentTarget.offsetWidth * 0.3;
    const thrown = Math.abs(speed) > 0.5 && speed * now.dx > 0;
    if (event.type === "pointerup" && (thrown || far)) return decide(now.dx > 0 ? "keep" : "skip", Math.abs(speed));
    hold(0, 0, 1);
  }

  function pressKey(event: KeyboardEvent<HTMLDivElement>) {
    onKeyDown?.(event);
    if (event.defaultPrevented || event.altKey || (event.target as Element).closest("input, textarea, select, [contenteditable]")) return;
    const withCommand = event.ctrlKey || event.metaKey;
    if (event.key === "ArrowRight" && !withCommand) decide("keep");
    else if (event.key === "ArrowLeft" && !withCommand) decide("skip");
    else if ((event.key === "z" && withCommand) || (event.key === "Backspace" && !withCommand)) undo();
    else return;
    event.preventDefault();
  }

  const stamp = (choice: CardStackChoice) => (
    <span
      aria-hidden="true"
      className={cn(
        "absolute top-4 rounded-lg px-3 py-1.5 text-sm font-semibold shadow-md",
        choice === "keep" ? "left-4 -rotate-6 bg-green-soft text-green-ink" : "right-4 rotate-6 bg-red-soft text-red-ink",
      )}
      style={{ opacity: `var(--${choice}, 0)` }}
    >
      {labels[choice]}
    </span>
  );

  return (
    <div role="group" aria-label={label} data-slot="card-stack" onKeyDown={pressKey} className={cn("w-full max-w-sm text-sm max-sm:overflow-x-clip max-sm:px-1", className)} {...props}>
      {/* One place that keeps the focus, while the cards in it come and go. */}
      <div
        ref={pile}
        role="group"
        tabIndex={0}
        aria-label={top ? `${getName(top)}, ${left.length} left` : "No card left"}
        aria-keyshortcuts="ArrowLeft ArrowRight Backspace"
        className="group/pile relative isolate mb-9 grid min-h-60 grid-cols-[minmax(0,1fr)] rounded-2xl outline-ring focus-visible:outline-2 focus-visible:outline-offset-2"
      >
        {!top && <div className="grid place-items-center rounded-2xl border border-dashed p-6 text-center">{end ? end(kept) : <p className="text-muted-foreground">That was the last one.</p>}</div>}
        {items.map((item) => {
          const key = getKey(item);
          const depth = left.indexOf(item);
          const isLeaving = leaving.some((one) => one.key === key) && depth < 0;
          if (!isLeaving && (depth < 0 || depth > 2)) return null;
          const isTop = depth === 0;
          return (
            <div
              key={key}
              ref={(element) => {
                if (element) cards.current.set(key, element);
                return () => {
                  cards.current.delete(key);
                };
              }}
              inert={!isTop}
              onPointerDown={isTop ? press : undefined}
              onPointerMove={isTop ? move : undefined}
              onPointerUp={isTop ? release : undefined}
              onPointerCancel={isTop ? release : undefined}
              onDragStart={(event) => event.preventDefault()}
              // Letting go over a link in the card is not a press on it.
              onClickCapture={(event) => {
                if (!wasDrag.current) return;
                event.preventDefault();
                event.stopPropagation();
              }}
              data-depth={isLeaving ? "gone" : depth}
              className={cn(
                "relative col-start-1 row-start-1 overflow-hidden rounded-2xl border border-transparent bg-card shadow-(--shadow-box) text-card-foreground",
                "transition-[transform,opacity,background-color,border-color] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none",
                depth === 2 && "starting:opacity-0",
                // On a dark page a shadow does not show, so the cards below are lighter and have an edge.
                depth > 0 && !isLeaving && "dark:border-foreground/25 dark:bg-[color-mix(in_oklab,var(--card),var(--foreground)_14%)]",
                isTop && "touch-pan-y cursor-grab select-none group-data-dragging/pile:cursor-grabbing group-data-dragging/pile:transition-none",
                isLeaving && "pointer-events-none",
              )}
              style={
                {
                  zIndex: isLeaving ? 9 : 3 - depth,
                  // The next cards come up while the top one is pulled away.
                  ...(depth > 0 && { transform: `translateY(calc((${depth} - var(--pull, 0)) * 0.625rem)) scale(calc(1 - (${depth} - var(--pull, 0)) * 0.05))`, transformOrigin: "bottom" }),
                } as CSSProperties
              }
            >
              {children(item)}
              {stamp("keep")}
              {stamp("skip")}
            </div>
          );
        })}
      </div>
      {/* Skip stays on the left in every language, because the card goes there. */}
      <div className="flex items-center gap-2 rtl:flex-row-reverse">
        <Button variant="secondary" size="lg" disabled={!top} focusableWhenDisabled onClick={() => decide("skip")} className="min-w-0 flex-1 px-3">
          <Icon path="M18 6 6 18M6 6l12 12" />
          <span className="truncate">{skipLabel}</span>
        </Button>
        <Button variant="ghost" size="icon" aria-label="Undo" disabled={!last} focusableWhenDisabled onClick={undo} className="size-10 pointer-coarse:size-11 rounded-full">
          <Icon path="M9 14 4 9l5-5M4 9h10a6 6 0 0 1 0 12h-3" />
        </Button>
        <Button size="lg" disabled={!top} focusableWhenDisabled onClick={() => decide("keep")} className="min-w-0 flex-1 px-3">
          <Icon path="M20 6 9 17l-5-5" />
          <span className="truncate">{keepLabel}</span>
        </Button>
      </div>
      <p aria-hidden="true" className="mt-3 text-center text-xs text-muted-foreground tabular-nums">
        {top ? `${left.length} left` : "None left"}
      </p>
      <p role="status" className="sr-only">
        {news}
      </p>
    </div>
  );
}

function Icon({ path }: { path: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={path} />
    </svg>
  );
}
