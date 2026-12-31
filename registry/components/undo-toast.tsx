"use client";

import { type ComponentProps, type CSSProperties, type ReactNode, useEffect, useEffectEvent, useId, useRef, useState, useSyncExternalStore } from "react";
import { cn } from "@/lib/utils";

export interface UndoItem {
  /** A new id starts the time again. */
  id: string;
  /** What just happened, such as "Invoice 2041 archived". */
  message: ReactNode;
}

export interface UndoToastProps<Item extends UndoItem> extends Omit<ComponentProps<"div">, "children"> {
  /** The last thing people did, or null when there is nothing to undo. */
  item: Item | null;
  /** Brings it back. Set `item` to null here too. */
  onUndo: (item: Item) => void;
  /** The time is over. Set `item` to null here. */
  onClose: (item: Item) => void;
  /** How long people can undo, in milliseconds. */
  duration?: number;
  label?: string;
}

const styles = `
@keyframes undo-toast-time { to { stroke-dashoffset: 100 } }
@keyframes undo-toast-in { from { opacity: 0; transform: translateY(6px) } }
`;

function onVisibility(update: () => void) {
  document.addEventListener("visibilitychange", update);
  return () => document.removeEventListener("visibilitychange", update);
}

/** One message with Undo and the seconds that are left. It waits while people point at it or are in it. */
export function UndoToast<Item extends UndoItem>({ item, onUndo, onClose, duration = 8000, label = "Undo", className, ...props }: UndoToastProps<Item>) {
  // Stays while the message fades out.
  const [shown, setShown] = useState(item);
  const [seconds, setSeconds] = useState(Math.ceil(duration / 1000));
  const [isPointed, setIsPointed] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const isHidden = useSyncExternalStore(onVisibility, () => document.hidden, () => false);
  const left = useRef(duration);
  const messageId = useId();
  const id = item?.id;
  const isWaiting = isPointed || isFocused || isHidden;

  if (item && item !== shown) {
    setShown(item);
    if (item.id !== shown?.id) setSeconds(Math.ceil(duration / 1000));
  }
  // The message goes away under the mouse, and nothing says that it left.
  if (!item && isPointed) setIsPointed(false);
  if (!item && isFocused) setIsFocused(false);

  useEffect(() => {
    left.current = duration;
  }, [id, duration]);

  const close = useEffectEvent(() => item && onClose(item));
  useEffect(() => {
    if (id === undefined || isWaiting) return;
    const start = performance.now();
    const before = left.current;
    const timer = setInterval(() => {
      left.current = before - (performance.now() - start);
      if (left.current > 0) return setSeconds(Math.ceil(left.current / 1000));
      clearInterval(timer);
      close();
    }, 100);
    return () => clearInterval(timer);
  }, [id, isWaiting, duration]);

  const onKeyDown = useEffectEvent((event: KeyboardEvent) => {
    if (!item || event.defaultPrevented || event.shiftKey || event.altKey || !(event.metaKey || event.ctrlKey) || event.key.toLowerCase() !== "z") return;
    // In a text, these keys undo typing.
    if (event.target instanceof Element && event.target.closest("input, textarea, select, [contenteditable]")) return;
    event.preventDefault();
    onUndo(item);
  });
  useEffect(() => {
    const listen = (event: KeyboardEvent) => onKeyDown(event);
    addEventListener("keydown", listen);
    return () => removeEventListener("keydown", listen);
  }, []);

  return (
    <div
      data-slot="undo-toast"
      className={cn("pointer-events-none fixed inset-x-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-50 flex justify-center", className)}
      {...props}
    >
      <style href="presets-undo-toast" precedence="default">
        {styles}
      </style>
      <p id={messageId} role="status" className="sr-only">
        {item && <span key={item.id}>{item.message}</span>}
      </p>
      {shown && (
        <div
          inert={!item}
          onPointerEnter={(event) => event.pointerType !== "touch" && setIsPointed(true)}
          onPointerLeave={() => setIsPointed(false)}
          onFocus={() => setIsFocused(true)}
          onBlur={() => setIsFocused(false)}
          onKeyDown={(event) => {
            if (event.key !== "Escape" || !item) return;
            event.stopPropagation();
            onClose(item);
          }}
          className={cn(
            "flex min-h-11 max-w-full items-center gap-3 rounded-xl bg-primary py-1.5 ps-3 pe-1.5 text-sm text-primary-foreground shadow-lg transition-[opacity,translate,visibility] duration-200 ease-out motion-reduce:transition-none",
            item ? "pointer-events-auto starting:translate-y-3 starting:opacity-0" : "invisible translate-y-3 opacity-0",
          )}
        >
          <span aria-hidden="true" className="relative grid size-7 shrink-0 place-items-center text-xs font-semibold tabular-nums">
            <svg viewBox="0 0 28 28" className="absolute inset-0 -rotate-90 rtl:-scale-y-100" fill="none" stroke="currentColor" strokeWidth="2.5">
              <circle cx="14" cy="14" r="12.5" className="opacity-25" />
              <circle
                key={shown.id}
                cx="14"
                cy="14"
                r="12.5"
                pathLength="100"
                strokeDasharray="100"
                strokeLinecap="round"
                style={{ "--time": `${duration}ms`, animationPlayState: isWaiting || !item ? "paused" : "running" } as CSSProperties}
                className="[animation:undo-toast-time_var(--time)_linear_forwards] motion-reduce:hidden"
              />
            </svg>
            {seconds}
          </span>
          <span key={shown.id} aria-hidden="true" className="line-clamp-2 min-w-0 flex-1 [animation:undo-toast-in_200ms_ease-out] motion-reduce:animate-none">
            {shown.message}
          </span>
          <button
            type="button"
            aria-describedby={messageId}
            aria-keyshortcuts="Meta+Z Control+Z"
            onClick={() => item && onUndo(item)}
            className="h-8 pointer-coarse:h-9 shrink-0 cursor-pointer rounded-(--radius-button) bg-primary-foreground/15 px-3.5 font-semibold outline-primary-foreground transition-colors hover:bg-primary-foreground/25 focus-visible:outline-2 focus-visible:-outline-offset-3"
          >
            {label}
          </button>
        </div>
      )}
    </div>
  );
}
