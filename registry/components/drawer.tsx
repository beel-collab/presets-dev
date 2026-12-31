"use client";

import { Drawer as BaseDrawer } from "@base-ui/react/drawer";
import {
  type ComponentProps,
  createContext,
  type CSSProperties,
  type ReactNode,
  type Ref,
  type RefObject,
  use,
  useRef,
  useState,
  useSyncExternalStore,
} from "react";
import { Button } from "@/components/presets/button";
import { cn } from "@/lib/utils";

type WithClassName<Props> = Omit<Props, "className"> & { className?: string };

const phone = "(max-width: 639px)";
const halfAndFull = [0.5, 1];
const settleTime = 350;

interface DrawerState {
  side: "right" | "left" | "bottom";
  modal: boolean;
  heights: number[];
  /** The height a bottom sheet rests at now. */
  height: number;
  setHeight: (height: number) => void;
  popupRef: RefObject<HTMLDivElement | null>;
  /** The last positions of the finger, to know its speed when it lets go. */
  movesRef: RefObject<{ y: number; time: number }[]>;
}

const DrawerContext = createContext<DrawerState | null>(null);

function useDrawer() {
  const drawer = use(DrawerContext);
  if (!drawer) throw new Error("Put this inside a Drawer.");
  return drawer;
}

function onPhoneChange(update: () => void) {
  const query = matchMedia(phone);
  query.addEventListener("change", update);
  return () => query.removeEventListener("change", update);
}

export interface DrawerProps extends Omit<BaseDrawer.Root.Props, "children" | "swipeDirection" | "snapPoints" | "snapPoint" | "defaultSnapPoint" | "onSnapPointChange"> {
  children?: ReactNode;
  /** Where it comes from. On phones it always comes from the bottom. */
  side?: "right" | "left" | "bottom";
  /** The heights a bottom sheet rests at, as parts of the screen. It never gets taller than its content. */
  snapPoints?: number[];
}

export function Drawer({ side = "right", snapPoints = halfAndFull, modal = true, onOpenChangeComplete, children, ...props }: DrawerProps) {
  const isPhone = useSyncExternalStore(onPhoneChange, () => matchMedia(phone).matches, () => false);
  const place = isPhone ? "bottom" : side;
  const [height, setHeight] = useState(snapPoints[0]);
  const popupRef = useRef<HTMLDivElement>(null);
  const movesRef = useRef<{ y: number; time: number }[]>([]);

  /** Makes the sheet leave the finger at the speed it had. */
  function keepSpeed(target: number, now: number) {
    const sheet = popupRef.current;
    if (!sheet) return;
    const [first] = movesRef.current;
    const last = movesRef.current.at(-1);
    const speed = first && last && now - last.time < 60 ? (last.y - first.y) / Math.max(last.time - first.time, 8) : 0;
    const distance = innerHeight - Math.min(sheet.offsetHeight, target * innerHeight) - sheet.getBoundingClientRect().top;
    // The easing starts 2.25 times faster than its average speed.
    const time = speed * distance > 0 ? Math.min(Math.max((2.25 * distance) / speed, 140), settleTime) : settleTime;
    sheet.style.setProperty("--time", `${Math.round(time)}ms`);
  }

  return (
    <BaseDrawer.Root
      // Without a backdrop people keep using the page, so a click there must not close the drawer.
      disablePointerDismissal={modal === false}
      {...props}
      modal={modal}
      swipeDirection={place === "bottom" ? "down" : place}
      snapPoints={place === "bottom" ? snapPoints : undefined}
      snapPoint={height}
      onSnapPointChange={(next, { reason, event }) => {
        if (typeof next !== "number" || reason !== "swipe") return;
        keepSpeed(next, event.timeStamp);
        setHeight(next);
      }}
      onOpenChangeComplete={(open) => {
        if (!open) setHeight(snapPoints[0]);
        onOpenChangeComplete?.(open);
      }}
    >
      <DrawerContext value={{ side: place, modal: modal !== false, heights: snapPoints, height, setHeight, popupRef, movesRef }}>
        {children}
      </DrawerContext>
    </BaseDrawer.Root>
  );
}

export const DrawerTrigger = BaseDrawer.Trigger;
export const DrawerClose = BaseDrawer.Close;

const ease = "ease-[cubic-bezier(0.32,0.72,0,1)]";

const places = {
  right: "inset-y-2 right-2 [transform:translateX(calc(var(--drawer-swipe-movement-x)-var(--depth)*2rem))_scale(calc(1-var(--depth)*0.03))] data-ending-style:[transform:translateX(calc(100%+1rem))] data-starting-style:[transform:translateX(calc(100%+1rem))]",
  left: "inset-y-2 left-2 [transform:translateX(calc(var(--drawer-swipe-movement-x)+var(--depth)*2rem))_scale(calc(1-var(--depth)*0.03))] data-ending-style:[transform:translateX(calc(-100%-1rem))] data-starting-style:[transform:translateX(calc(-100%-1rem))]",
  bottom: cn(
    "inset-x-0 bottom-0 mx-auto max-h-[calc(100%-2.5rem)] w-full max-w-2xl origin-top rounded-b-none border-b-0",
    "[transform:translateY(calc(var(--drawer-snap-point-offset)+var(--drawer-swipe-movement-y)-var(--nested-drawers)*0.75rem))_scale(calc(1-var(--nested-drawers)*0.05))] data-ending-style:[transform:translateY(100%)] data-starting-style:[transform:translateY(100%)]",
    // Fills the gap when people pull the sheet higher than it goes.
    "after:absolute after:inset-x-0 after:top-full after:h-24 after:bg-inherit",
  ),
};

function setRef<Element>(ref: Ref<Element> | undefined, element: Element | null) {
  if (typeof ref === "function") return ref(element);
  if (ref) ref.current = element;
}

export interface DrawerContentProps extends Omit<WithClassName<BaseDrawer.Popup.Props>, "style"> {
  style?: CSSProperties;
  /** Shows the X button in the corner. */
  showCloseButton?: boolean;
}

export function DrawerContent({ className, children, showCloseButton = true, style, onClick, ref, ...props }: DrawerContentProps) {
  const { side, modal, heights, height, setHeight, popupRef, movesRef } = useDrawer();
  // How much of a sheet is below the screen at its lowest height.
  const [hidden, setHidden] = useState(0);
  const pressedAtRef = useRef<number | null>(null);
  const sheet = side === "bottom";
  const tallest = heights[heights.length - 1];
  const canGrow = sheet && hidden > 1;

  function measure(element: HTMLDivElement | null) {
    popupRef.current = element;
    const leave = setRef(ref, element);
    if (!element) return;
    const observer = new ResizeObserver(() => setHidden(element.offsetHeight - heights[0] * innerHeight));
    observer.observe(element);
    return () => {
      observer.disconnect();
      if (leave) leave();
      else setRef(ref, null);
    };
  }

  function watchFinger() {
    function record(event: PointerEvent | TouchEvent) {
      const { clientY } = "touches" in event ? event.touches[0] : event;
      movesRef.current = [...movesRef.current.filter(({ time }) => event.timeStamp - time < 80), { y: clientY, time: event.timeStamp }];
    }
    const options = { capture: true, passive: true };
    addEventListener("touchmove", record, options);
    addEventListener("pointermove", record, options);
    return () => {
      removeEventListener("touchmove", record, options);
      removeEventListener("pointermove", record, options);
    };
  }

  function toggleHeight() {
    popupRef.current?.style.removeProperty("--time");
    setHeight(height === tallest ? heights[0] : tallest);
  }

  return (
    <BaseDrawer.VirtualKeyboardProvider>
      <BaseDrawer.Portal>
        {modal && (
          <BaseDrawer.Backdrop
            data-slot="drawer-backdrop"
            className={cn(
              "fixed inset-0 z-50 bg-black/50 transition-opacity duration-300 data-ending-style:opacity-0 data-starting-style:opacity-0 data-swiping:duration-0 motion-reduce:transition-none",
              !canGrow && "opacity-[calc(1-var(--drawer-swipe-progress))]",
            )}
          />
        )}
        <BaseDrawer.Viewport ref={watchFinger} className={cn("fixed inset-0 z-50", !modal && "pointer-events-none")}>
          <BaseDrawer.Popup
            data-slot="drawer-content"
            ref={measure}
            style={{ "--hidden": `${Math.max(hidden, 0)}px`, ...style } as CSSProperties}
            className={cn(
              "group/drawer pointer-events-auto absolute flex w-[26rem] max-w-[calc(100%-1rem)] flex-col rounded-2xl border border-transparent bg-popover shadow-(--shadow-popup) text-popover-foreground outline-ring focus-visible:outline-2",
              "transition-transform duration-(--time) [--time:300ms] data-nested-drawer-swiping:duration-0 data-swiping:duration-0 data-swiping:select-none motion-reduce:transition-none",
              // A quick throw closes it quickly.
              "data-ending-style:duration-[calc(var(--drawer-swipe-strength)*300ms)]",
              // A drawer behind another one steps back and gets darker.
              "[--depth:calc(var(--nested-drawers)-var(--drawer-swipe-progress))]",
              "before:pointer-events-none before:absolute before:inset-0 before:z-20 before:rounded-[inherit] before:bg-black before:opacity-0 before:transition-opacity before:duration-300 data-nested-drawer-open:before:opacity-40 motion-reduce:before:transition-none",
              ease,
              // Keeps the footer on the screen while part of the sheet is below it.
              sheet && "[--lift:clamp(0px,calc(var(--drawer-snap-point-offset)+var(--drawer-swipe-movement-y)),var(--hidden))]",
              places[side],
              className,
            )}
            // A press somewhere else is not the end of a press on the handle.
            onPointerDownCapture={() => {
              pressedAtRef.current = null;
            }}
            {...props}
            onClick={(event) => {
              onClick?.(event);
              // Dragging captures the mouse, so the click after a press on the handle arrives here.
              const pressedAt = pressedAtRef.current;
              pressedAtRef.current = null;
              if (canGrow && pressedAt !== null && Math.abs(event.clientY - pressedAt) < 4) toggleHeight();
            }}
          >
            {sheet && (
              <div
                data-slot="drawer-handle"
                className={cn("relative flex h-6 shrink-0 touch-none items-center justify-center", canGrow && "cursor-pointer")}
                onPointerDown={(event) => {
                  pressedAtRef.current = event.clientY;
                }}
              >
                <span className="h-1 w-9 rounded-full bg-muted-foreground/40" />
                {canGrow && (
                  // For the keyboard and screen readers. Presses go through it to the strip, which can also be dragged.
                  <button
                    type="button"
                    onClick={toggleHeight}
                    aria-label={height === tallest ? "Make it shorter" : "Make it taller"}
                    className="pointer-events-none absolute inset-x-[35%] inset-y-0 rounded-md outline-ring focus-visible:outline-2 focus-visible:-outline-offset-2"
                  />
                )}
              </div>
            )}
            <BaseDrawer.Content className="flex min-h-0 flex-1 flex-col">{children}</BaseDrawer.Content>
            {showCloseButton && (
              <BaseDrawer.Close
                render={
                  <Button
                    variant="ghost"
                    size="icon"
                    aria-label="Close"
                    className={cn("absolute right-3 rounded-full text-muted-foreground", sheet ? "top-5" : "top-3")}
                  />
                }
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                  <path d="M18 6 6 18M6 6l12 12" />
                </svg>
              </BaseDrawer.Close>
            )}
          </BaseDrawer.Popup>
        </BaseDrawer.Viewport>
      </BaseDrawer.Portal>
    </BaseDrawer.VirtualKeyboardProvider>
  );
}

export function DrawerHeader({ className, ...props }: ComponentProps<"div">) {
  const { side } = useDrawer();
  return (
    <div
      data-slot="drawer-header"
      className={cn("flex shrink-0 flex-col gap-1 pr-14 pb-4 pl-4", side === "bottom" ? "pt-0" : "pt-4", className)}
      {...props}
    />
  );
}

export function DrawerTitle({ className, ...props }: WithClassName<BaseDrawer.Title.Props>) {
  return <BaseDrawer.Title data-slot="drawer-title" className={cn("text-lg leading-7 font-semibold", className)} {...props} />;
}

export function DrawerDescription({ className, ...props }: WithClassName<BaseDrawer.Description.Props>) {
  return (
    <BaseDrawer.Description data-slot="drawer-description" className={cn("text-sm text-muted-foreground", className)} {...props} />
  );
}

/** The part that scrolls. */
export function DrawerBody({ className, onFocus, onWheel, ...props }: ComponentProps<"div">) {
  const { side, heights, height, setHeight } = useDrawer();
  const tallest = heights[heights.length - 1];
  // At a lower height, dragging the content makes the sheet taller. It scrolls once the sheet is at its tallest.
  const locked = side === "bottom" && height !== tallest;

  return (
    <div
      data-slot="drawer-body"
      className={cn("min-h-0 flex-1 overscroll-contain px-4 pb-4", locked ? "overflow-hidden" : "overflow-y-auto", className)}
      onFocus={(event) => {
        // Something reached with Tab, or a field to type in, must not stay below the screen.
        if (locked && event.target.matches(":focus-visible")) setHeight(tallest);
        onFocus?.(event);
      }}
      onWheel={(event) => {
        if (locked && event.deltaY > 0) setHeight(tallest);
        onWheel?.(event);
      }}
      {...props}
    />
  );
}

/** The actions. They stay on the screen at every height. */
export function DrawerFooter({ className, ...props }: ComponentProps<"div">) {
  const { side } = useDrawer();
  return (
    <div
      data-slot="drawer-footer"
      className={cn(
        "z-10 flex shrink-0 justify-end gap-3 border-t bg-popover px-4 pt-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]",
        "[transform:translateY(calc(var(--lift,0px)*-1))] transition-transform duration-(--time) group-data-swiping/drawer:duration-0 motion-reduce:transition-none",
        ease,
        side !== "bottom" && "rounded-b-2xl",
        className,
      )}
      {...props}
    />
  );
}
