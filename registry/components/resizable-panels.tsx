"use client";

import { type ComponentProps, createContext, type CSSProperties, type KeyboardEvent, type PointerEvent, use, useEffect, useId, useImperativeHandle, useRef, useState } from "react";
import { cn } from "@/lib/utils";

/** Pixels, or a part of the group such as "50%". */
export type PanelSize = number | `${number}%`;

const OrientationContext = createContext<"horizontal" | "vertical">("horizontal");

export interface ResizablePanelsProps extends ComponentProps<"div"> {
  /** horizontal puts the panels next to each other, vertical on top of each other. */
  orientation?: "horizontal" | "vertical";
}

/** Needs a height. One panel in it has no defaultSize and fills the rest. */
export function ResizablePanels({ orientation = "horizontal", className, ...props }: ResizablePanelsProps) {
  return (
    <OrientationContext value={orientation}>
      <div
        data-slot="resizable-panels"
        className={cn("flex size-full min-h-0 min-w-0 overflow-hidden", orientation === "vertical" && "flex-col", className)}
        {...props}
      />
    </OrientationContext>
  );
}

export interface ResizablePanelProps extends Omit<ComponentProps<"div">, "id"> {
  /** The size at first, and after a double click on the line. Leave it out for the panel that fills the rest. */
  defaultSize?: PanelSize;
  minSize?: PanelSize;
  /** Twice the default size, or 80% for a size in percent. */
  maxSize?: PanelSize;
  /** The size from last time, if you saved it. */
  savedSize?: PanelSize;
  /** Called with the new size when people let go of the line, so you can save it. */
  onSizeChange?: (size: PanelSize) => void;
  /** Names the line for screen readers: "Resize" and this. */
  label?: string;
  /** The side of the panel with the line. Use start for a panel at the right or the bottom. */
  edge?: "start" | "end";
  /** Lets people fold the panel away by dragging past half of its smallest size. */
  collapsible?: boolean;
  collapsed?: boolean;
  defaultCollapsed?: boolean;
  onCollapsedChange?: (collapsed: boolean) => void;
}

export function ResizablePanel({ defaultSize, minSize, ...props }: ResizablePanelProps) {
  if (defaultSize !== undefined) return <SizedPanel defaultSize={defaultSize} minSize={minSize} {...props} />;
  return <FillingPanel minSize={minSize} {...props} />;
}

function FillingPanel({ minSize = 0, className, style, ...props }: Pick<ResizablePanelProps, "minSize"> & ComponentProps<"div">) {
  const vertical = use(OrientationContext) === "vertical";
  return (
    <div
      data-slot="resizable-panel"
      data-fills=""
      style={{ [vertical ? "minHeight" : "minWidth"]: css(minSize), ...style }}
      className={cn("min-h-0 min-w-0 flex-1 overflow-hidden", className)}
      {...props}
    />
  );
}

const css = (size: PanelSize) => (typeof size === "number" ? `${size}px` : size);
const toPixels = (size: PanelSize, whole: number) => (typeof size === "number" ? size : (parseFloat(size) / 100) * whole);
const clamp = (value: number, min: number, max: number) => Math.max(min, Math.min(value, max));

function SizedPanel({
  defaultSize,
  minSize = typeof defaultSize === "number" ? Math.round(defaultSize / 2) : "15%",
  maxSize = typeof defaultSize === "number" ? defaultSize * 2 : "80%",
  savedSize,
  onSizeChange,
  label = "panel",
  edge = "end",
  collapsible = false,
  collapsed: collapsedProp,
  defaultCollapsed = false,
  onCollapsedChange,
  className,
  style,
  children,
  ref,
  ...props
}: ResizablePanelProps & { defaultSize: PanelSize }) {
  const vertical = use(OrientationContext) === "vertical";
  const id = useId();
  const panel = useRef<HTMLDivElement>(null);
  useImperativeHandle(ref, () => panel.current!, []);
  const drag = useRef<{ at: number; size: number; limits: ReturnType<typeof measure> }>(null);
  const [ownSize, setOwnSize] = useState<PanelSize>();
  const [innerCollapsed, setInnerCollapsed] = useState(defaultCollapsed);
  const [dragging, setDragging] = useState(false);
  // While the panel folds, its content keeps this width, so the text does not wrap again and again.
  const [frozen, setFrozen] = useState<number>();

  const collapsed = collapsible && (collapsedProp ?? innerCollapsed);
  const [wasCollapsed, setWasCollapsed] = useState(collapsed);
  const size = ownSize ?? savedSize ?? defaultSize;
  const [now, min, max] = [size, minSize, maxSize].map((value) => Math.round(parseFloat(String(value))));
  const unit = typeof defaultSize === "number" ? "pixels" : "percent";

  // Also when a button elsewhere folds it or brings it back.
  if (collapsed !== wasCollapsed) {
    setWasCollapsed(collapsed);
    if (typeof size === "number") setFrozen(size);
  }

  useEffect(() => {
    if (collapsed || frozen === undefined) return;
    let stopped = false;
    const moves = panel.current?.getAnimations() ?? [];
    Promise.allSettled(moves.map(({ finished }) => finished)).then(() => {
      if (!stopped) setFrozen(undefined);
    });
    return () => {
      stopped = true;
    };
  }, [collapsed, frozen]);

  function measure() {
    const element = panel.current!;
    const group = element.parentElement!;
    const length = (box: Element) => (vertical ? box.getBoundingClientRect().height : box.getBoundingClientRect().width);
    const whole = length(group);
    const rest = group.querySelector(":scope > [data-fills]");
    const restStyle = rest && getComputedStyle(rest)[vertical ? "minHeight" : "minWidth"];
    const restMin = restStyle ? toPixels(restStyle.endsWith("%") ? (restStyle as PanelSize) : parseFloat(restStyle) || 0, whole) : 0;
    const size = length(element);
    const smallest = toPixels(minSize, whole);
    // The panel that fills the rest keeps its own smallest size.
    const largest = Math.max(smallest, Math.min(toPixels(maxSize, whole), rest ? size + length(rest) - restMin : Infinity));
    return { whole, size, smallest, largest };
  }

  function fold(next: boolean) {
    if (!collapsible || next === collapsed) return;
    if (next) setFrozen(measure().size);
    setInnerCollapsed(next);
    onCollapsedChange?.(next);
  }

  /** Sets a size in pixels and returns it in the unit of defaultSize. */
  function resize(pixels: number, { whole, smallest, largest }: ReturnType<typeof measure>): PanelSize {
    const fitted = clamp(pixels, smallest, largest);
    const next: PanelSize = typeof defaultSize === "number" ? Math.round(fitted) : `${Math.round((fitted / whole) * 1000) / 10}%`;
    setOwnSize(next);
    fold(false);
    return next;
  }

  function save(next: PanelSize) {
    onSizeChange?.(next);
  }

  function onPointerDown(event: PointerEvent<HTMLDivElement>) {
    if (event.button !== 0) return;
    event.preventDefault();
    event.currentTarget.focus({ preventScroll: true });
    event.currentTarget.setPointerCapture(event.pointerId);
    const limits = measure();
    drag.current = { at: vertical ? event.clientY : event.clientX, size: limits.size, limits };
    setDragging(true);
  }

  function onPointerMove(event: PointerEvent) {
    if (!drag.current) return;
    const { at, size: start, limits } = drag.current;
    const moved = ((vertical ? event.clientY : event.clientX) - at) * (edge === "end" ? 1 : -1);
    if (moved === 0) return;
    if (collapsible && start + moved < limits.smallest / 2) fold(true);
    else resize(start + moved, limits);
  }

  function endDrag() {
    if (!drag.current) return;
    drag.current = null;
    setDragging(false);
    if (ownSize !== undefined && !collapsed) save(ownSize);
  }

  function reset() {
    setOwnSize(defaultSize);
    fold(false);
    save(defaultSize);
  }

  function onKeyDown(event: KeyboardEvent) {
    const limits = measure();
    const step = event.shiftKey ? 64 : 16;
    const [less, more] = vertical ? ["ArrowUp", "ArrowDown"] : ["ArrowLeft", "ArrowRight"];
    const [shrink, grow] = edge === "end" ? [less, more] : [more, less];
    // A press while the panel still moves counts from where it is going.
    const current = toPixels(size, limits.whole);
    if (event.key === "Enter") fold(!collapsed);
    else if (event.key === shrink && current <= limits.smallest + 1) fold(true);
    else if (event.key === grow && collapsed) save(resize(limits.smallest, limits));
    else if (collapsed && event.key === shrink) return;
    else if (event.key === shrink) save(resize(current - step, limits));
    else if (event.key === grow) save(resize(current + step, limits));
    else if (event.key === "Home") save(resize(limits.smallest, limits));
    else if (event.key === "End") save(resize(limits.largest, limits));
    else return;
    event.preventDefault();
  }

  const line = (
    <div
      role="separator"
      tabIndex={0}
      data-slot="resizable-line"
      data-dragging={dragging || undefined}
      aria-label={`Resize ${label}`}
      aria-controls={id}
      aria-orientation={vertical ? "horizontal" : "vertical"}
      aria-valuenow={collapsed ? 0 : now}
      aria-valuemin={collapsible ? 0 : min}
      aria-valuemax={max}
      aria-valuetext={collapsed ? "Folded" : `${now} ${unit}`}
      onPointerDown={onPointerDown}
      onPointerMove={onPointerMove}
      onPointerUp={endDrag}
      onPointerCancel={endDrag}
      onLostPointerCapture={endDrag}
      onDoubleClick={reset}
      onKeyDown={onKeyDown}
      className={cn(
        "relative z-10 shrink-0 touch-none bg-border outline-hidden select-none",
        // A wide area to grab around a thin line.
        "before:absolute after:absolute after:rounded-full after:bg-ring after:opacity-0 after:transition-opacity after:duration-150 motion-reduce:after:transition-none",
        "hover:after:opacity-100 hover:after:delay-100 focus-visible:after:opacity-100 data-dragging:after:opacity-100",
        vertical
          ? "h-px w-full cursor-row-resize before:inset-x-0 before:-inset-y-1.5 after:inset-x-0 after:-inset-y-px pointer-coarse:before:-inset-y-4"
          : "w-px cursor-col-resize before:inset-y-0 before:-inset-x-1.5 after:inset-y-0 after:-inset-x-px pointer-coarse:before:-inset-x-4",
      )}
    >
      {/* A small grip, so people see that the line can be moved. */}
      <span aria-hidden="true" className={cn("absolute top-1/2 left-1/2 -translate-1/2 rounded-full bg-input", vertical ? "h-1 w-7" : "h-7 w-1")} />
    </div>
  );
  const box = (
    <div
      ref={panel}
      id={id}
      data-slot="resizable-panel"
      data-collapsed={collapsed || undefined}
      style={{ flexBasis: collapsed ? 0 : css(size), ...style }}
      className={cn(
        // The content is held at the line, so a folding panel slides out of view.
        "flex min-h-0 min-w-0 shrink overflow-hidden",
        vertical && "flex-col",
        edge === "end" && "justify-end",
        (!dragging || frozen !== undefined) && "transition-[flex-basis] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none",
        className,
      )}
      {...props}
    >
      <div
        inert={collapsed}
        style={{ [vertical ? "height" : "width"]: frozen ?? "100%" } as CSSProperties}
        className="min-h-0 min-w-0 shrink-0 overflow-hidden"
      >
        {children}
      </div>
    </div>
  );

  return edge === "end" ? (
    <>
      {box}
      {line}
    </>
  ) : (
    <>
      {line}
      {box}
    </>
  );
}
