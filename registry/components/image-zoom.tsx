"use client";

import { type ComponentProps, type KeyboardEvent, type PointerEvent, useEffect, useId, useRef, useState } from "react";
import { Button } from "@/components/presets/button";
import { cn } from "@/lib/utils";

/** A place on the picture. x and y go from 0 to 1, from the top left corner. */
export interface ZoomPoint {
  x: number;
  y: number;
}

export interface ImageZoomProps extends Omit<ComponentProps<"div">, "children"> {
  src: string;
  /** What is in the picture, for people who cannot see it. */
  alt: string;
  /** A larger file for the lens. It loads when the lens opens for the first time. */
  zoomSrc?: string;
  /** How much larger things are under the lens. A press on the picture doubles it. */
  zoom?: number;
  /** Where the lens is, when you control it. null closes it. */
  point?: ZoomPoint | null;
  /** The lens starts here, and comes back here when the mouse leaves. */
  defaultPoint?: ZoomPoint | null;
  onPointChange?: (point: ZoomPoint | null) => void;
  /** The name of the button that opens the lens. */
  label?: string;
}

const arrows: Record<string, [number, number]> = { ArrowLeft: [-1, 0], ArrowRight: [1, 0], ArrowUp: [0, -1], ArrowDown: [0, 1] };
const middle: ZoomPoint = { x: 0.5, y: 0.5 };
const inside = (value: number) => Math.min(Math.max(value, 0), 1);

/** A picture with a lens. It follows the mouse, a finger can hold it from below, and the arrow keys move it. */
export function ImageZoom({ src, alt, zoomSrc = src, zoom = 2.5, point: controlled, defaultPoint = null, onPointChange, label = "Look closer", className, onKeyDown, ...props }: ImageZoomProps) {
  const [own, setOwn] = useState(defaultPoint);
  const [closer, setCloser] = useState(1);
  const [follows, setFollows] = useState(false);
  const [sharp, setSharp] = useState<string>();
  const [failed, setFailed] = useState<string>();
  const frame = useRef<HTMLDivElement>(null);
  const picture = useRef<HTMLImageElement>(null);
  // From the finger to the middle of the lens.
  const grip = useRef<ZoomPoint>(undefined);
  const since = useRef(0);
  const help = useId();

  const point = controlled === undefined ? own : controlled;
  // The lens closes where it was, not in the middle.
  const [last, setLast] = useState(point ?? middle);
  if (point && (point.x !== last.x || point.y !== last.y)) setLast(point);
  // The large file is only asked for when somebody looks.
  const [used, setUsed] = useState(point !== null);
  if (point && !used) setUsed(true);

  // A picture can fail before React is there to hear it.
  useEffect(() => {
    if (picture.current?.complete && !picture.current.naturalWidth) picture.current.dispatchEvent(new Event("error"));
  }, []);

  function show(next: ZoomPoint | null) {
    const to = next && { x: inside(next.x), y: inside(next.y) };
    if (!to) setCloser(1);
    setOwn(to);
    onPointChange?.(to);
  }
  function placeOf(event: { clientX: number; clientY: number }) {
    const box = frame.current!.getBoundingClientRect();
    return { x: (event.clientX - box.left) / box.width, y: (event.clientY - box.top) / box.height };
  }

  /** An open lens glides to the pointer first, and then stays on it. */
  function follow(event: PointerEvent) {
    if (!point) since.current = -Infinity;
    setFollows(event.timeStamp - since.current > 200);
  }

  function press(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType !== "touch" || !event.isPrimary || !(event.target as Element).closest("[data-lens]")) return;
    // A finger holds the lens from below, so it never covers what people look at.
    const box = frame.current!.getBoundingClientRect();
    const lens = frame.current!.querySelector("[data-lens]")!.getBoundingClientRect();
    grip.current = { x: 0, y: (lens.height / 2 + 12) / box.height };
    since.current = event.timeStamp;
    event.currentTarget.setPointerCapture(event.pointerId);
  }
  function move(event: PointerEvent<HTMLDivElement>) {
    if (event.pointerType === "touch") {
      if (!grip.current) return;
      const { x, y } = placeOf(event);
      follow(event);
      show({ x, y: y - grip.current.y });
      return;
    }
    if ((event.target as Element).closest("button")) return;
    follow(event);
    show(placeOf(event));
  }
  function letGo() {
    grip.current = undefined;
    setFollows(false);
  }

  function pressKey(event: KeyboardEvent) {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const arrow = arrows[event.key];
    const from = point ?? last;
    if (arrow) show(point ? { x: from.x + arrow[0] * 0.04, y: from.y + arrow[1] * 0.04 } : from);
    else if (point && (event.key === "+" || event.key === "=")) setCloser(Math.min(closer * 1.25, 3));
    else if (point && event.key === "-") setCloser(Math.max(closer / 1.25, 0.6));
    else if (point && event.key === "Escape") show(null);
    else return;
    event.preventDefault();
    setFollows(false);
  }

  const glide = cn("transition-transform duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none", follows && "transition-none");
  const large = zoom * closer;
  // The spot under the pointer stays under the pointer, so the lens never has to leave the picture. A little space keeps the two edges apart.
  const place = (length: string, at: number) => `clamp(0.5rem, ${at} * ${length} - var(--lens) / 2, ${length} - var(--lens) - 0.5rem)`;
  const x = place("100cqw", last.x);
  const y = place("100cqh", last.y);

  return (
    <div
      data-slot="image-zoom"
      data-open={point ? "" : undefined}
      className={cn("group/zoom relative w-full overflow-hidden rounded-xl bg-muted text-sm [--lens:min(12rem,46cqw,80cqh)]", className)}
      {...props}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        if (!event.defaultPrevented && failed !== src) pressKey(event);
      }}
    >
      {failed === src ? (
        <p className="grid min-h-40 place-items-center p-5 text-center text-pretty text-muted-foreground">
          <span>
            This picture did not load.<span className="sr-only"> It shows: {alt}</span>
          </span>
        </p>
      ) : (
        <div
          ref={frame}
          onPointerEnter={(event) => {
            since.current = event.timeStamp;
          }}
          onPointerDown={press}
          onPointerMove={move}
          onPointerUp={letGo}
          onPointerCancel={letGo}
          onPointerLeave={(event) => {
            if (event.pointerType === "touch") return;
            setFollows(false);
            setCloser(1);
            show(defaultPoint);
          }}
          onClick={(event) => {
            if ((event.target as Element).closest("button")) return;
            const { x, y } = placeOf(event);
            // The first press of a finger opens the lens. A press on the open lens looks even closer.
            if (point && (event.target as Element).closest("[data-lens]")) setCloser(closer > 1 ? 1 : 2);
            else show({ x, y });
          }}
          className="relative size-full select-none"
        >
          <img ref={picture} src={src} alt={alt} draggable={false} onError={() => setFailed(src)} className="block size-full object-cover" />
          <div aria-hidden="true" className="@container-size pointer-events-none absolute inset-0">
            <div data-lens="" className={cn("absolute top-0 left-0 size-(--lens) touch-none", glide, point ? "pointer-events-auto cursor-none" : "invisible transition-[visibility] delay-150")} style={{ transform: `translate(${x}, ${y})` }}>
              <div
                className={cn(
                  "size-full overflow-hidden rounded-[1.75rem] border-3 border-background bg-muted shadow-xl transition-[scale,opacity] duration-150 ease-out motion-reduce:transition-none dark:border-foreground",
                  !point && "scale-80 opacity-0",
                )}
              >
                {used && (
                  <div className={cn("-mt-0.75 -ml-0.75 h-[100cqh] w-[100cqw] origin-top-left", glide)} style={{ transform: `translate(calc(${last.x} * ${1 - large} * 100cqw - ${x}), calc(${last.y} * ${1 - large} * 100cqh - ${y})) scale(${large})` }}>
                    <img src={src} alt="" draggable={false} className="absolute inset-0 size-full max-w-none object-cover" />
                    {zoomSrc !== src && (
                      <img
                        src={zoomSrc}
                        alt=""
                        draggable={false}
                        onLoad={() => setSharp(zoomSrc)}
                        className={cn("absolute inset-0 size-full max-w-none object-cover transition-opacity duration-200 motion-reduce:transition-none", sharp !== zoomSrc && "opacity-0")}
                      />
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
          <Button
            variant="secondary"
            size="icon"
            aria-label={label}
            aria-pressed={point !== null}
            aria-describedby={help}
            onClick={() => show(point ? null : last)}
            className="absolute end-3 bottom-3 rounded-full bg-background/90 pointer-coarse:size-11"
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <path d={`M11 4a7 7 0 1 1 0 14 7 7 0 0 1 0-14M20 20l-4-4M8 11h6${point ? "" : "M11 8v6"}`} />
            </svg>
          </Button>
          <span id={help} hidden>
            The arrow keys move the lens. Plus and minus change how close it looks.
          </span>
        </div>
      )}
    </div>
  );
}
