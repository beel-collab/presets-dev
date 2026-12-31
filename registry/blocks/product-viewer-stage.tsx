"use client";

import { type KeyboardEvent, type PointerEvent, type ReactNode, type Ref, useEffect, useEffectEvent, useImperativeHandle, useRef, useState } from "react";
import { Button } from "@/components/presets/button";
import { clamp, glide, prefersLessMotion } from "@/components/presets/photo-viewer-motion";
import type { Part, Point } from "@/components/presets/product-viewer-mesh";
import { facing, type Paint, painter, type Pose, toScreen } from "@/components/presets/product-viewer-paint";
import { cn } from "@/lib/utils";

const tones = {
  blue: "bg-blue-soft",
  gray: "bg-muted",
  green: "bg-green-soft",
  orange: "bg-orange-soft",
  pink: "bg-pink-soft",
  purple: "bg-purple-soft",
  teal: "bg-teal-soft",
  yellow: "bg-yellow-soft",
};

/** How it stands when nobody has touched it. */
const start: Pose = { turn: -32, tilt: 9, zoom: 1, x: 0, y: 0.09, z: 0 };
const lowest = -40;
const highest = 45;
/** Dots of the drawing for one pixel. The stitches are fine, so it is 2 on every screen. */
const sharp = 2;
/** Pixels on the ruler for one degree. */
const ruler = 1.4;
const sides = ["the front", "the front left", "the left", "the back left", "the back", "the back right", "the right", "the front right"];

export interface ViewerColor {
  id: string;
  name: string;
  /** The colors of the parts. The first one is also on the button. */
  paint: Paint;
  /** The color behind the product. */
  tone: "blue" | "gray" | "green" | "orange" | "pink" | "purple" | "teal" | "yellow";
  /** Photos of one whole turn to the right, the front first, all with the same light and distance. With them, no model is drawn. */
  photos?: string[];
}

export interface ViewerPoint {
  id: string;
  name: string;
  text: string;
  /** Where it is on the product, and where this side looks. */
  at: Point;
  out: Point;
  /** How the product turns to show it, in degrees. */
  turn: number;
  tilt: number;
  /** How close it comes. */
  zoom?: number;
}

export interface ViewerProduct {
  name: string;
  kind: string;
  about: string;
  /** With tax, in the smallest unit, such as cents. */
  price: number;
  colors: ViewerColor[];
  points: ViewerPoint[];
}

export interface StageHandle {
  /** Turns the product to a point and comes closer. Without one, it goes back to how it stood. */
  show: (point?: ViewerPoint) => void;
}

interface ProductStageProps {
  ref: Ref<StageHandle>;
  name: string;
  parts: Part[];
  color: ViewerColor;
  points: ViewerPoint[];
  open?: string;
  onOpen: (id?: string) => void;
  /** Stands beside the ruler, such as the colors. */
  children: ReactNode;
}

export function ProductStage({ ref, name, parts, color, points, open, onOpen, children }: ProductStageProps) {
  const root = useRef<HTMLDivElement>(null);
  const canvas = useRef<HTMLCanvasElement>(null);
  const photo = useRef<HTMLImageElement>(null);
  const marks = useRef<HTMLDivElement>(null);
  const shadow = useRef<HTMLDivElement>(null);
  const dial = useRef<HTMLDivElement>(null);
  const pose = useRef<Pose>(start);
  /** Where a movement is going, so fast presses add up. */
  const goal = useRef<Pose>(undefined);
  const stop = useRef(() => {});
  const brush = useRef<ReturnType<typeof painter>>(undefined);
  const paints = useRef<{ from: Paint; to: Paint; mix: number }>({ from: color.paint, to: color.paint, mix: 1 });
  const drag = useRef<{ x: number; y: number; pose: Pose; perPixel: number; moves: { x: number; time: number }[] }>(undefined);
  /** The turn that is read out. The picture itself changes without React. */
  const [turn, setTurn] = useState(start.turn);
  const [state, setState] = useState<"waiting" | "ready" | "broken">("waiting");
  const photos = color.photos?.length ? color.photos : undefined;

  function draw() {
    const element = canvas.current;
    const now = pose.current;
    const shape = root.current!.clientWidth / Math.max(root.current!.clientHeight, 1);
    if (photos && photo.current) {
      const index = Math.round((((now.turn % 360) + 360) % 360) / (360 / photos.length)) % photos.length;
      if (photo.current.getAttribute("src") !== photos[index]) photo.current.src = photos[index];
    } else if (element) {
      const { from, to, mix } = paints.current;
      brush.current?.draw(now, from, to, mix, Math.round(root.current!.clientHeight * sharp));
    }
    points.forEach((point, index) => {
      const mark = marks.current!.children[index] as HTMLElement;
      const { x, y } = toScreen(point.at, now, shape);
      mark.style.left = `${(x * 100).toFixed(2)}%`;
      mark.style.top = `${(y * 100).toFixed(2)}%`;
      const isAway = facing(point.out, now) < 0.05 || Math.min(x, y, 1 - x, 1 - y) < 0.04;
      // A hidden button cannot keep the focus, so the ruler takes it.
      if (isAway && mark === document.activeElement) dial.current!.focus({ preventScroll: true });
      mark.toggleAttribute("data-away", isAway);
      mark.inert = isAway;
    });
    dial.current!.style.setProperty("--at", `${-now.turn * ruler}px`);
    // Seen from the side, the product is narrower. From below, there is no floor.
    const side = Math.abs(Math.cos((now.turn * Math.PI) / 180));
    shadow.current!.style.scale = `${(0.55 + side * 0.45) * now.zoom} ${now.zoom}`;
    shadow.current!.style.opacity = String(clamp(1 - Math.max(-now.tilt, 0) / 12 - (now.zoom - 1) * 2, 0, 1));
  }
  const redraw = useEffectEvent(draw);

  function go(next: Pose, speed = 0) {
    stop.current();
    goal.current = next;
    setTurn(next.turn);
    const now = pose.current;
    stop.current = glide(
      [now.turn, now.tilt, now.zoom, now.x, now.y, now.z],
      [next.turn, next.tilt, next.zoom, next.x, next.y, next.z],
      [speed, 0, 0, 0, 0, 0],
      ([turn, tilt, zoom, x, y, z]) => {
        pose.current = { turn, tilt, zoom, x, y, z };
        draw();
      },
      () => {
        goal.current = undefined;
      },
    );
  }
  const turnBy = (by: number, tilt = 0) => {
    const now = goal.current ?? pose.current;
    go({ ...now, turn: now.turn + by, tilt: clamp(now.tilt + tilt, lowest, highest) });
  };
  /** The same direction, but without going around more than half. */
  const closest = (turn: number) => turn + 360 * Math.round((pose.current.turn - turn) / 360);

  useImperativeHandle(ref, () => ({
    show: (point) => {
      if (!point) return go({ ...start, turn: closest(start.turn) });
      const near = photos ? 0 : 0.72;
      const [x, y, z] = point.at;
      go({ turn: closest(point.turn), tilt: point.tilt, zoom: photos ? 1 : (point.zoom ?? 1.55), x: x * near, y: y * near, z: z * near });
    },
  }));

  const resized = useEffectEvent(() => {
    const element = canvas.current;
    if (element) {
      // It goes on below the colors and the ruler, so a close product is not cut off.
      const height = root.current!.parentElement!.clientHeight;
      element.style.height = `${height}px`;
      element.width = Math.round(root.current!.clientWidth * sharp);
      element.height = Math.round(height * sharp);
    }
    draw();
  });

  const hasPhotos = Boolean(photos);
  useEffect(() => {
    const element = canvas.current;
    const observer = new ResizeObserver(() => resized());
    observer.observe(root.current!);
    if (!element) return () => observer.disconnect();
    const begin = () => {
      brush.current = painter(element, parts);
      setState(brush.current ? "ready" : "broken");
      if (brush.current) resized();
    };
    // The browser may take the graphics card away for a while, such as after sleep.
    const lost = (event: Event) => event.preventDefault();
    begin();
    element.addEventListener("webglcontextlost", lost);
    element.addEventListener("webglcontextrestored", begin);
    return () => {
      observer.disconnect();
      element.removeEventListener("webglcontextlost", lost);
      element.removeEventListener("webglcontextrestored", begin);
      brush.current?.free();
      brush.current = undefined;
    };
  }, [parts, hasPhotos]);
  useEffect(() => () => stop.current(), []);

  // The new color comes in over the old one.
  const { paint } = color;
  useEffect(() => {
    const { from, to, mix } = paints.current;
    if (to === paint) return;
    paints.current = { from: mix > 0.5 ? to : from, to: paint, mix: 0 };
    if (prefersLessMotion()) paints.current.mix = 1;
    let frame = requestAnimationFrame(function step() {
      paints.current.mix = Math.min(paints.current.mix + 0.06, 1);
      redraw();
      if (paints.current.mix < 1) frame = requestAnimationFrame(step);
    });
    return () => cancelAnimationFrame(frame);
  }, [paint]);
  useEffect(() => {
    // All photos are there before somebody turns it.
    photos?.forEach((src) => {
      new Image().src = src;
    });
    redraw();
  }, [photos]);

  function press(event: PointerEvent<HTMLDivElement>, perPixel: number) {
    if (event.button !== 0) return;
    stop.current();
    goal.current = undefined;
    event.currentTarget.setPointerCapture(event.pointerId);
    drag.current = { x: event.clientX, y: event.clientY, pose: pose.current, perPixel, moves: [] };
  }
  function follow(event: PointerEvent<HTMLDivElement>, tilts: boolean) {
    const now = drag.current;
    if (!now) return;
    now.moves = [...now.moves.filter(({ time }) => event.timeStamp - time < 140), { x: event.clientX, time: event.timeStamp }];
    // On a phone, up and down scrolls the page.
    const tilt = tilts && event.pointerType !== "touch" ? now.pose.tilt + (event.clientY - now.y) * 0.3 : now.pose.tilt;
    pose.current = { ...now.pose, turn: now.pose.turn + (event.clientX - now.x) * now.perPixel, tilt: clamp(tilt, lowest, highest) };
    draw();
  }
  function release(event: PointerEvent<HTMLDivElement>) {
    const now = drag.current;
    drag.current = undefined;
    if (!now) return;
    const [first, last] = [now.moves[0], now.moves[now.moves.length - 1]];
    const isThrown = event.type === "pointerup" && now.moves.length > 1 && event.timeStamp - last.time < 100;
    const speed = isThrown ? ((last.x - first.x) / Math.max(last.time - first.time, 8)) * now.perPixel : 0;
    go({ ...pose.current, turn: pose.current.turn + speed * 260 }, speed);
  }
  /** So the skin of the product stays under the finger. */
  const skin = () => 180 / Math.PI / (0.33 * Math.min(root.current!.clientHeight, root.current!.clientWidth) * pose.current.zoom);

  function keys(event: KeyboardEvent) {
    const step = { ArrowLeft: [-15, 0], ArrowRight: [15, 0], ArrowUp: [0, 10], ArrowDown: [0, -10], PageUp: [90, 0], PageDown: [-90, 0] }[event.key];
    if (step) turnBy(step[0], step[1]);
    else if (event.key === "Home") go({ ...(goal.current ?? pose.current), turn: closest(0) });
    else return;
    event.preventDefault();
  }

  const angle = ((Math.round(turn) % 360) + 360) % 360;
  return (
    <div className={cn("relative flex flex-col overflow-hidden rounded-3xl transition-colors duration-500 motion-reduce:transition-none", tones[color.tone])}>
      <div
        ref={root}
        onPointerDown={(event) => press(event, skin())}
        onPointerMove={(event) => follow(event, true)}
        onPointerUp={release}
        onPointerCancel={release}
        className="relative aspect-square w-full cursor-grab touch-pan-y select-none active:cursor-grabbing @xl:aspect-4/3 @3xl:aspect-auto @3xl:min-h-110 @3xl:flex-1"
      >
        {/* A soft light behind, and the shadow on the floor. */}
        <div className="absolute inset-0 bg-[radial-gradient(closest-side,var(--background),transparent)] opacity-45" />
        <div ref={shadow} className="absolute inset-x-[27%] bottom-[7%] h-[7%] rounded-full bg-foreground/35 blur-xl dark:bg-background" />
        {photos ? (
          <img ref={photo} src={photos[0]} alt={`${name} in ${color.name}`} draggable={false} className="absolute inset-0 size-full object-contain" />
        ) : (
          <canvas ref={canvas} role="img" aria-label={`${name} in ${color.name}`} className={cn("absolute inset-x-0 top-0 w-full transition-opacity duration-500 motion-reduce:transition-none", state !== "ready" && "opacity-0")} />
        )}
        {state === "broken" && !photos && <p className="absolute inset-0 m-auto h-fit max-w-64 text-center text-sm text-pretty">Your browser cannot show the model. The list says everything in words.</p>}
        <div ref={marks} className={cn(state === "broken" && !photos && "hidden")}>
          {points.map((point, index) => (
            <button
              key={point.id}
              type="button"
              aria-label={`${index + 1}, ${point.name}`}
              aria-pressed={open === point.id}
              onPointerDown={(event) => event.stopPropagation()}
              onClick={() => onOpen(open === point.id ? undefined : point.id)}
              className="group absolute grid size-10 pointer-coarse:size-11 -translate-1/2 cursor-pointer place-items-center rounded-full outline-none transition-[opacity,scale] duration-200 data-away:pointer-events-none data-away:scale-50 data-away:opacity-0 motion-reduce:transition-none"
            >
              {/* When it is open, it is a ring, so the part can be seen. */}
              <span className="grid size-7 place-items-center rounded-full bg-background text-xs font-semibold text-foreground tabular-nums shadow-md outline-ring transition-[scale,width,height,background-color,color] duration-200 group-hover:scale-115 group-focus-visible:outline-2 group-focus-visible:outline-offset-2 group-aria-pressed:size-10 group-aria-pressed:bg-transparent group-aria-pressed:text-transparent group-aria-pressed:ring-2 group-aria-pressed:ring-primary group-aria-pressed:inset-ring-3 group-aria-pressed:inset-ring-background motion-reduce:transition-none">
                {index + 1}
              </span>
            </button>
          ))}
        </div>
      </div>

      <div className="relative flex flex-wrap items-center justify-between gap-x-6 gap-y-2 p-4 pt-0 @xl:p-5 @xl:pt-0">
        {children}
        <div className="flex flex-1 basis-62 items-center gap-1 rounded-full bg-background p-1 shadow-sm">
          <Turn label="Turn to the left" path="M4 12a8 8 0 1 0 2.4-5.7L4 8.5M4 4v4.5h4.5" onClick={() => turnBy(-45)} />
          <div
            ref={dial}
            role="slider"
            tabIndex={0}
            aria-label={`Turn the ${name}`}
            aria-valuemin={0}
            aria-valuemax={359}
            aria-valuenow={angle}
            aria-valuetext={`From ${sides[Math.round(angle / 45) % 8]}`}
            onKeyDown={keys}
            onPointerDown={(event) => press(event, 1 / ruler)}
            onPointerMove={(event) => follow(event, false)}
            onPointerUp={release}
            onPointerCancel={release}
            className="relative h-9 w-40 flex-1 cursor-ew-resize touch-pan-y rounded-full outline-ring focus-visible:outline-2"
          >
            {/* A ruler without an end. The one dark line stands still. */}
            <span className="pointer-events-none absolute inset-0 overflow-hidden mask-[linear-gradient(to_right,transparent,#000_25%,#000_75%,transparent)]">
              <span
                style={{ backgroundSize: `${15 * ruler}px 8px`, backgroundPosition: "calc(50% + var(--at, 0px)) center" }}
                className="absolute inset-0 bg-[linear-gradient(to_right,var(--muted-foreground)_1.5px,transparent_1.5px)] bg-repeat-x"
              />
            </span>
            <span className="absolute inset-y-1.5 left-1/2 w-0.75 -translate-x-1/2 rounded-full bg-primary ring-6 ring-background" />
          </div>
          <Turn label="Turn to the right" path="M20 12a8 8 0 1 1-2.4-5.7L20 8.5M20 4v4.5h-4.5" onClick={() => turnBy(45)} />
        </div>
      </div>
    </div>
  );
}

function Turn({ label, path, onClick }: { label: string; path: string; onClick: () => void }) {
  return (
    <Button variant="ghost" size="icon" aria-label={label} onClick={onClick} className="rounded-full">
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d={path} />
      </svg>
    </Button>
  );
}
