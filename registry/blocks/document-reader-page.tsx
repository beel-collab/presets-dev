"use client";

import { type ComponentProps, createContext, type ReactNode, type Ref, use, useImperativeHandle, useLayoutEffect, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { Button } from "@/components/presets/button";
import { cn } from "@/lib/utils";

interface Spots {
  active?: string;
  unsure: string[];
  labels: Record<string, string>;
  onPick: (id: string) => void;
}
export const SpotContext = createContext<Spots>({ unsure: [], labels: {}, onPick: () => {} });

/** All pages are drawn this wide, and then made larger or smaller as a whole. */
const pageWidth = 560;
const readable = 0.8;
const largest = 2.5;

export interface PageCamera {
  /** Brings the place of a value to the middle, and close enough to read it. */
  show: (id: string) => void;
  showAll: () => void;
}

/** The document. It moves like a camera: the page flies to the place, and people can still scroll and zoom. */
export function DocumentView({ camera, label, className, children }: { camera: Ref<PageCamera>; label: string; className?: string; children: ReactNode }) {
  const box = useRef<HTMLDivElement>(null);
  const desk = useRef<HTMLDivElement>(null);
  const layer = useRef<HTMLDivElement>(null);
  const pages = useRef<HTMLDivElement>(null);
  const flight = useRef<Animation>(null);
  const [size, setSize] = useState<{ fit: number; height: number }>();
  /** Undefined means that the whole width of the page fits. */
  const [zoom, setZoom] = useState<number>();
  const fit = size?.fit ?? 1;
  const scale = Math.max(zoom ?? fit, fit);

  useLayoutEffect(() => {
    if (!box.current || !pages.current) return;
    const measure = () => {
      if (!box.current || !desk.current || !pages.current) return;
      const { paddingLeft, paddingRight } = getComputedStyle(desk.current);
      const room = box.current.clientWidth - parseFloat(paddingLeft) - parseFloat(paddingRight);
      if (room > 0) setSize({ fit: Math.min(room / pageWidth, 1.2), height: pages.current.offsetHeight });
    };
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(box.current);
    observer.observe(pages.current);
    return () => observer.disconnect();
  }, []);

  /** Jumps to the new view, and then plays the way from the old one. So it can be interrupted at any time. */
  function fly(next: number | undefined, spot?: Element | null) {
    const [view, paper] = [box.current, layer.current];
    if (!view || !paper) return;
    const from = paper.getBoundingClientRect();
    const frame = view.getBoundingClientRect();
    // What is in the middle now stays in the middle, when there is no place to go to.
    const middle = { x: (frame.left + frame.width / 2 - from.left) / from.width, y: (frame.top + frame.height / 2 - from.top) / from.height };
    flight.current?.cancel();
    flushSync(() => setZoom(next));
    const now = paper.getBoundingClientRect();
    const goal = spot?.getBoundingClientRect();
    const [x, y] = goal ? [goal.left + goal.width / 2, goal.top + goal.height / 2] : [now.left + middle.x * now.width, now.top + middle.y * now.height];
    view.scrollTo({ left: view.scrollLeft + x - frame.left - frame.width / 2, top: view.scrollTop + y - frame.top - frame.height / 2, behavior: "instant" });
    // The top edge must not cut through words. When it does, the page moves up until they are out of sight.
    const cut = [...paper.querySelectorAll("*")]
      .filter((one) => !one.firstElementChild)
      .map((one) => one.getBoundingClientRect())
      .filter(({ top, bottom, height }) => top < frame.top && bottom > frame.top && height < 64);
    if (goal && cut.length > 0) view.scrollTop += Math.max(...cut.map(({ bottom }) => bottom)) - frame.top + 4;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const to = paper.getBoundingClientRect();
    flight.current = paper.animate(
      { transform: [`translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${from.width / to.width})`, "none"] },
      { duration: 500, easing: "cubic-bezier(0.16, 1, 0.3, 1)" },
    );
  }

  useImperativeHandle(camera, () => ({
    show(id) {
      const spot = box.current?.querySelector(`[data-spot="${CSS.escape(id)}"]`);
      if (!spot || !box.current) return;
      const [place, frame] = [spot.getBoundingClientRect(), box.current.getBoundingClientRect()];
      const isInView = place.top > frame.top + 40 && place.bottom < frame.bottom - 40 && place.left > frame.left && place.right < frame.right;
      if (scale < readable) fly(1, spot);
      else if (!isInView || flight.current?.playState === "running") fly(zoom, spot);
    },
    showAll: () => zoom !== undefined && fly(undefined),
  }));

  const button = "size-8 pointer-coarse:size-11";
  return (
    <div className={cn("relative flex min-h-0 flex-col bg-muted", className)}>
      <div ref={box} role="region" aria-label={label} tabIndex={0} className="min-h-0 flex-1 overflow-auto overscroll-contain outline-ring [overflow-anchor:none] focus-visible:outline-2 focus-visible:-outline-offset-2">
        {/* Clipped, so a page that flies past the edge does not change how far the box can scroll. */}
        <div ref={desk} className="grid min-h-full w-max min-w-full content-center overflow-clip p-4 pb-0">
          <div className={cn("relative mx-auto transition-opacity duration-150", !size && "opacity-0")} style={{ width: pageWidth * scale, height: size && size.height * scale }}>
            <div ref={layer} className="absolute inset-0 origin-top-left">
              <div ref={pages} className="grid origin-top-left gap-4" style={{ width: pageWidth, transform: `scale(${scale})` }}>
                {children}
              </div>
            </div>
          </div>
        </div>
      </div>
      <div className="mx-auto my-2 flex shrink-0 items-center rounded-(--radius-button) bg-card shadow-sm">
        <Button variant="ghost" size="icon" className={button} aria-label="Zoom out" disabled={scale <= fit} focusableWhenDisabled onClick={() => fly(scale / 1.4 <= fit ? undefined : scale / 1.4)}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <path d="M6 12h12" />
          </svg>
        </Button>
        <span className="w-12 text-center text-xs tabular-nums">{Math.round(scale * 100)}%</span>
        <Button variant="ghost" size="icon" className={button} aria-label="Zoom in" disabled={scale >= largest} focusableWhenDisabled onClick={() => fly(Math.min(scale * 1.4, largest))}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <path d="M6 12h12M12 6v12" />
          </svg>
        </Button>
      </div>
    </div>
  );
}

/** One sheet of paper. Put your own page in it: HTML, or a picture of a scanned page. */
export function DocumentPage({ className, ...props }: ComponentProps<"div">) {
  return <div className={cn("relative overflow-hidden rounded-sm bg-card text-xs leading-5 text-card-foreground shadow-md", className)} {...props} />;
}

export interface SpotProps {
  /** The id of the value that was read here. */
  value: string;
  /** For a picture of a page: left, top, width and height in percent of the page. Without it, put the words inside. */
  box?: [left: number, top: number, width: number, height: number];
  className?: string;
  children?: ReactNode;
}

/** The place in the document where a value was read. A press on it opens the value. */
export function Spot({ value, box, className, children }: SpotProps) {
  const { active, unsure, labels, onPick } = use(SpotContext);
  if (!(value in labels)) return children;
  const isActive = active === value;
  return (
    <button
      type="button"
      // The list of values does the same for the keyboard, so Tab does not have to go through the page too.
      tabIndex={-1}
      data-spot={value}
      data-active={isActive || undefined}
      aria-label={children ? undefined : labels[value]}
      onClick={() => onPick(value)}
      style={box && { left: `${box[0]}%`, top: `${box[1]}%`, width: `${box[2]}%`, height: `${box[3]}%` }}
      className={cn(
        "relative -mx-1 cursor-pointer rounded-xs px-1 text-left outline-primary transition-colors duration-200 select-text motion-reduce:transition-none",
        box && "absolute m-0",
        unsure.includes(value) ? "bg-yellow-soft/70 text-yellow-ink hover:bg-yellow-soft" : "bg-chosen/40 hover:bg-chosen/80",
        // On top of a picture, the words underneath have to stay readable.
        box && "mix-blend-multiply",
        isActive && "z-10 outline-2 outline-offset-2 motion-safe:animate-[document-spot_450ms_cubic-bezier(0.16,1,0.3,1)]",
        className,
      )}
    >
      <style href="document-spot" precedence="default">
        {"@keyframes document-spot { from { outline-offset: 18px; outline-color: transparent } }"}
      </style>
      {children}
    </button>
  );
}
