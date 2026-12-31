"use client";

import { type ComponentProps, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode, useEffect, useImperativeHandle, useLayoutEffect, useRef, useState } from "react";
import { Button } from "@/components/presets/button";
import { cn } from "@/lib/utils";

export interface CoverFlowItem {
  id: string;
  /** An <img> or another picture. It fills the cover. */
  picture: ReactNode;
  title: string;
  /** One short line under the title. */
  about?: string;
}

export interface CoverFlowProps extends Omit<ComponentProps<"section">, "children"> {
  items: CoverFlowItem[];
  /** What the pictures are, such as "New hats". Screen readers say it. */
  label: string;
  /** Which picture is in front at first. The middle one looks best. */
  defaultIndex?: number;
  onIndexChange?: (index: number) => void;
  /** Shown between the arrows instead of the count, such as a link to the picture in front. onIndexChange says which one that is. */
  action?: ReactNode;
  /** The shape and corners of a cover, such as aspect-square. */
  coverClassName?: string;
}

// --cover-at is the place in the row, also halfway: 1.5 is between the second and the third. Everything follows from it.
const css = `
@property --cover-at { syntax: "<number>"; inherits: true; initial-value: 0; }
.cover-flow-row { --cover: clamp(9.5rem, 40cqi, 17rem); transition: --cover-at 550ms cubic-bezier(.2, .8, .2, 1); }
.cover-flow-row[data-held] { transition: none; }
.cover-flow-cover, .cover-flow-words { --from: calc(var(--place) - var(--cover-at)); --side: clamp(-1, var(--from), 1); --away: max(var(--from), -1 * var(--from)); grid-area: 1 / 1; }
.cover-flow-cover {
  width: var(--cover);
  z-index: calc(200 - round(var(--away) * 2));
  opacity: clamp(0, 4 - var(--away), 1);
  transform: perspective(60rem)
    translateX(calc(var(--cover) * (var(--side) * .77 + (var(--from) - var(--side)) * .23)))
    translateZ(calc(min(var(--away), 1) * -7rem))
    rotateY(calc(var(--side) * -38deg));
}
.cover-flow-shade { opacity: clamp(0, var(--away) * .05, .16); }
.cover-flow-words { opacity: clamp(0, 1 - var(--away) * 2.2, 1); translate: calc(var(--from) * 2.5rem) 0; }
@media (prefers-reduced-motion: reduce) { .cover-flow-row { transition: none; } }
`;

export function CoverFlow({ items, label, defaultIndex = 0, onIndexChange, action, coverClassName, className, ref, ...props }: CoverFlowProps) {
  const root = useRef<HTMLElement>(null);
  useImperativeHandle(ref, () => root.current!, []);
  const row = useRef<HTMLDivElement>(null);
  const drag = useRef<{ x: number; at: number; step: number; lastX: number; lastTime: number; speed: number; isMoving: boolean }>(undefined);
  const wasDragged = useRef(false);
  const [first] = useState(defaultIndex);
  const [chosen, setChosen] = useState(defaultIndex);
  const last = Math.max(items.length - 1, 0);
  const index = Math.min(Math.max(chosen, 0), last);

  /** Where the row is now, also in the middle of a movement. */
  const now = () => parseFloat(getComputedStyle(row.current!).getPropertyValue("--cover-at")) || 0;
  /** How far the finger goes for one picture. */
  const stepWidth = () => (row.current!.querySelector<HTMLElement>(".cover-flow-cover")?.offsetWidth || 200) * 0.72;

  function hold(at: number) {
    row.current!.dataset.held = "";
    // Past the ends it gets heavy.
    const place = at < 0 ? at * 0.3 : at > last ? last + (at - last) * 0.3 : at;
    row.current!.style.setProperty("--cover-at", `${place}`);
  }
  function goTo(target: number) {
    const next = Math.min(Math.max(target, 0), last);
    delete row.current!.dataset.held;
    row.current!.style.setProperty("--cover-at", `${next}`);
    setChosen(next);
    if (next !== index) onIndexChange?.(next);
  }

  // The list can get shorter than the place.
  useLayoutEffect(() => row.current!.style.setProperty("--cover-at", `${index}`), [index]);

  // Swiping sideways on a trackpad. React can not stop the browser from going back a page, so this listens by itself.
  const settle = useRef(goTo);
  useEffect(() => {
    settle.current = goTo;
  });
  useEffect(() => {
    const element = row.current!;
    let timer: ReturnType<typeof setTimeout>;
    function wheel(event: WheelEvent) {
      if (Math.abs(event.deltaX) <= Math.abs(event.deltaY)) return;
      event.preventDefault();
      hold(now() + event.deltaX / stepWidth());
      clearTimeout(timer);
      timer = setTimeout(() => settle.current(Math.round(now())), 120);
    }
    element.addEventListener("wheel", wheel, { passive: false });
    return () => {
      clearTimeout(timer);
      element.removeEventListener("wheel", wheel);
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps -- a new listener in the middle of a swipe would lose its timer
  }, [last]);

  function press(event: PointerEvent<HTMLDivElement>) {
    wasDragged.current = false;
    if (event.button !== 0 || !event.isPrimary || !last) return;
    drag.current = { x: event.clientX, at: now(), step: stepWidth(), lastX: event.clientX, lastTime: event.timeStamp, speed: 0, isMoving: false };
  }
  function move(event: PointerEvent<HTMLDivElement>) {
    const state = drag.current;
    if (!state) return;
    if (!state.isMoving) {
      if (Math.abs(event.clientX - state.x) < 5) return;
      state.isMoving = wasDragged.current = true;
      event.currentTarget.setPointerCapture(event.pointerId);
    }
    hold(state.at - (event.clientX - state.x) / state.step);
    const time = event.timeStamp - state.lastTime;
    if (time <= 0) return;
    state.speed = 0.7 * ((state.lastX - event.clientX) / time) + 0.3 * state.speed;
    state.lastX = event.clientX;
    state.lastTime = event.timeStamp;
  }
  function release(event: PointerEvent<HTMLDivElement>) {
    const state = drag.current;
    drag.current = undefined;
    if (!state?.isMoving) return;
    const at = now();
    const speed = event.timeStamp - state.lastTime > 80 ? 0 : state.speed;
    let target = Math.round(at + (speed * 200) / state.step);
    // A clear throw always reaches the next picture.
    if (speed > 0.3) target = Math.max(target, Math.floor(at) + 1);
    if (speed < -0.3) target = Math.min(target, Math.ceil(at) - 1);
    goTo(target);
  }

  function pressKey(event: KeyboardEvent) {
    // Keys inside a picture belong to what is in it.
    if (event.target !== event.currentTarget) return;
    const target = { ArrowRight: index + 1, ArrowLeft: index - 1, Home: 0, End: last }[event.key];
    if (target === undefined) return;
    event.preventDefault();
    goTo(target);
  }

  if (!items.length) return null;
  const current = items[index];

  return (
    <section ref={root} data-slot="cover-flow" aria-roledescription="carousel" aria-label={label} className={cn("@container w-full min-w-0", className)} {...props}>
      <style href="presets-cover-flow" precedence="default">
        {css}
      </style>
      <div ref={row} className="cover-flow-row" style={{ "--cover-at": first } as CSSProperties}>
        <div
          role="group"
          aria-label="Pictures"
          tabIndex={0}
          onPointerDown={press}
          onPointerMove={move}
          onPointerUp={release}
          onPointerCancel={release}
          onKeyDown={pressKey}
          onDragStart={(event) => event.preventDefault()}
          className={cn(
            "touch-pan-y rounded-xl py-3 outline-ring select-none focus-visible:outline-2",
            last > 0 && "cursor-grab active:cursor-grabbing",
          )}
        >
          {/* On a phone the outer pictures run out at the edge. The room above and below is for the shadows. */}
          <div className="-my-8 grid justify-items-center overflow-x-clip py-6 [mask-image:linear-gradient(90deg,transparent,#000_1.5rem,#000_calc(100%-1.5rem),transparent)]">
            {items.map(({ id, title, picture }, place) => (
              <div
                key={id}
                role="group"
                aria-roledescription="slide"
                aria-label={`${title}, ${place + 1} of ${items.length}`}
                data-current={place === index || undefined}
                onClickCapture={(event) => {
                  // A press on a picture at the side brings it to the front. Letting go after a drag is no press at all.
                  if (place === index && !wasDragged.current) return;
                  event.preventDefault();
                  event.stopPropagation();
                  if (!wasDragged.current) goTo(place);
                }}
                className={cn("cover-flow-cover relative aspect-4/5 overflow-hidden rounded-2xl bg-secondary shadow-lg", Math.abs(place - index) > 3 && "pointer-events-none", coverClassName, "[&_img]:size-full [&_img]:object-cover")}
                style={{ "--place": place } as CSSProperties}
              >
                {picture}
                <span aria-hidden="true" className="cover-flow-shade pointer-events-none absolute inset-0 bg-background" />
                {/* A thin line, so a dark picture still has an edge on a dark page. */}
                <span aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-[inherit] inset-ring inset-ring-foreground/15" />
              </div>
            ))}
          </div>
        </div>
        {/* All words lie on top of each other, so the longest one sets the height and nothing jumps. */}
        <div aria-hidden="true" className="mx-auto mt-3 grid max-w-md overflow-x-clip px-4 text-center">
          {items.map(({ id, title, about }, place) => (
            <div key={id} className={cn("cover-flow-words", place !== index && "pointer-events-none")} style={{ "--place": place } as CSSProperties}>
              <p className="text-lg font-semibold">{title}</p>
              {about && <p className="text-sm text-muted-foreground">{about}</p>}
            </div>
          ))}
        </div>
      </div>
      <p role="status" className="sr-only">
        {[current.title, current.about, `${index + 1} of ${items.length}`].filter(Boolean).join(", ")}
      </p>
      {last > 0 && (
        <div className="mt-4 flex items-center justify-center gap-3">
          <Button variant="secondary" size="icon" aria-label="Previous picture" disabled={index === 0} focusableWhenDisabled onClick={() => goTo(index - 1)} className="rounded-full pointer-coarse:size-11">
            <Arrow path="m15 6-6 6 6 6" />
          </Button>
          {action ?? (
            <span aria-hidden="true" className="min-w-12 text-center text-sm text-muted-foreground tabular-nums">
              {index + 1} of {items.length}
            </span>
          )}
          <Button variant="secondary" size="icon" aria-label="Next picture" disabled={index === last} focusableWhenDisabled onClick={() => goTo(index + 1)} className="rounded-full pointer-coarse:size-11">
            <Arrow path="m9 6 6 6-6 6" />
          </Button>
        </div>
      )}
    </section>
  );
}

function Arrow({ path }: { path: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={path} />
    </svg>
  );
}
