"use client";

import { type ComponentProps, type CSSProperties, type ReactNode, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Button } from "@/components/presets/button";
import { cn } from "@/lib/utils";

const tones = {
  info: { path: "M12 11v5M12 7.5h.01", color: "bg-blue-soft text-blue-ink" },
  success: { path: "M19 7 10 16.5 5.5 12", color: "bg-green-soft text-green-ink" },
  warning: { path: "M12 7v6M12 16.5h.01", color: "bg-yellow-soft text-yellow-ink" },
  error: { path: "m8 8 8 8M16 8l-8 8", color: "bg-red-soft text-red-ink" },
};

export interface ToastStackItem {
  id: string;
  title: ReactNode;
  /** One or two more lines. */
  description?: ReactNode;
  /** Adds an icon. */
  tone?: keyof typeof tones;
  /** Something else in front, such as an avatar. */
  icon?: ReactNode;
  /** One button, such as "Open". The message stays until you take it out. */
  action?: { label: string; onClick: () => void };
}

export interface ToastStackProps extends Omit<ComponentProps<"section">, "children" | "ref"> {
  /** The messages, newest last. */
  items: ToastStackItem[];
  /** Take the message out of `items`. */
  onDismiss: (id: string) => void;
  /** Adds "Dismiss all" over the open stack. */
  onDismissAll?: () => void;
  /** How many show at once. Older ones move up when newer ones are gone. */
  max?: number;
}

const gap = 8;

/** Messages on top of each other. They fan out while people point at them, focus them or tap them. */
export function ToastStack({ items, onDismiss, onDismissAll, max = 5, className, ...props }: ToastStackProps) {
  const root = useRef<HTMLElement>(null);
  const list = useRef<HTMLOListElement>(null);
  const [isPointed, setIsPointed] = useState(false);
  const [isHeld, setIsHeld] = useState(false);
  const newestFirst = items.toReversed();
  const isOpen = (isPointed || isHeld) && items.length > 1;

  // Each message needs the heights of those under it.
  useLayoutEffect(() => {
    if (!isOpen) return;
    let y = 0;
    for (const row of [...list.current!.children].slice(0, max) as HTMLElement[]) {
      const height = (row.firstElementChild as HTMLElement).offsetHeight + 2 * row.clientTop;
      row.style.setProperty("--y", `${-y}px`);
      row.style.setProperty("--height", `${height}px`);
      y += height + gap;
    }
    root.current!.style.setProperty("--fan", `${y}px`);
  }, [isOpen, items, max]);

  useEffect(() => {
    if (!isHeld) return;
    const onPress = (event: PointerEvent) => !root.current?.contains(event.target as Node) && setIsHeld(false);
    addEventListener("pointerdown", onPress);
    return () => removeEventListener("pointerdown", onPress);
  }, [isHeld]);

  async function dismiss(id: string, row: HTMLElement) {
    if (row.contains(document.activeElement)) {
      const next = (row.nextElementSibling ?? row.previousElementSibling)?.querySelector<HTMLElement>("[data-dismiss]");
      if (next) next.focus({ preventScroll: true });
      else setIsHeld(false);
    }
    if (row.animate && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
      await row.animate({ opacity: 0, translate: "0 0.5rem" }, { duration: 140, easing: "ease-out", fill: "forwards" }).finished.catch(() => {});
    }
    onDismiss(id);
  }

  return (
    <section
      ref={root}
      data-slot="toast-stack"
      aria-label="Messages"
      {...props}
      onPointerEnter={(event) => event.pointerType !== "touch" && setIsPointed(true)}
      onPointerLeave={() => setIsPointed(false)}
      onFocus={(event) => event.target.matches(":focus-visible") && setIsHeld(true)}
      onBlur={(event) => !event.currentTarget.contains(event.relatedTarget) && setIsHeld(false)}
      onClick={(event) => !(event.target as Element).closest("a, button") && setIsHeld(true)}
      className={cn("group/stack fixed end-4 bottom-4 z-50 w-96 max-w-[calc(100%-2rem)] text-sm", className)}
      data-open={isOpen || undefined}
    >
      {/* Keeps the mouse inside the stack between two messages. */}
      {isOpen && <span aria-hidden="true" className="absolute inset-x-0 bottom-0 h-[calc(var(--fan)+2.5rem)]" />}
      <ol ref={list} aria-live="polite" aria-relevant="additions" className="relative">
        {newestFirst.map(({ id, title, description, tone, icon, action }, index) => (
          <li
            key={id}
            style={{ "--index": index, zIndex: items.length - index } as CSSProperties}
            className={cn(
              "inset-x-0 bottom-0 origin-bottom overflow-hidden rounded-xl border border-transparent bg-popover shadow-(--shadow-popup) text-popover-foreground",
              "transition-[transform,opacity,height,visibility] duration-350 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none starting:opacity-0 starting:[transform:translateY(60%)]",
              index === 0
                ? "relative"
                : "absolute h-full [transform:translateY(calc(var(--index)*-0.625rem))_scale(calc(1-var(--index)*0.05))] group-data-[open]/stack:h-(--height) group-data-[open]/stack:[transform:translateY(var(--y))]",
              index > 2 && "opacity-0 group-data-[open]/stack:opacity-100",
              index >= max && "invisible",
            )}
          >
            <div className={cn("flex items-start gap-3 p-3.5 transition-opacity duration-200 motion-reduce:transition-none", index > 0 && "opacity-0 group-data-[open]/stack:opacity-100")}>
              {icon ??
                (tone && (
                  <span className={cn("grid size-9 shrink-0 place-items-center rounded-full", tones[tone].color)}>
                    <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="2.25" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                      <path d={tones[tone].path} />
                    </svg>
                  </span>
                ))}
              <div className="min-w-0 flex-1 self-center leading-5">
                <p className="font-semibold wrap-anywhere">{title}</p>
                {description && <p className="line-clamp-2 text-muted-foreground">{description}</p>}
              </div>
              {action && (
                <Button variant="secondary" size="sm" onClick={action.onClick}>
                  {action.label}
                </Button>
              )}
              <Button
                data-dismiss=""
                variant="ghost"
                size="icon"
                aria-label="Dismiss"
                className="-me-1 size-8 text-muted-foreground"
                onClick={(event) => void dismiss(id, event.currentTarget.closest("li")!)}
              >
                <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                  <path d="M18 6 6 18M6 6l12 12" />
                </svg>
              </Button>
            </div>
          </li>
        ))}
      </ol>
      {items.length > 1 && (
        <div className="invisible absolute inset-x-0 bottom-0 flex h-8 items-center justify-between rounded-lg bg-background ps-3.5 text-muted-foreground opacity-0 transition-[transform,opacity,visibility] duration-350 ease-[cubic-bezier(0.22,1,0.36,1)] group-data-[open]/stack:visible group-data-[open]/stack:[transform:translateY(calc(var(--fan)*-1))] group-data-[open]/stack:opacity-100 motion-reduce:transition-none">
          <p>{items.length > max ? `Newest ${max} of ${items.length} messages` : `${items.length} messages`}</p>
          {onDismissAll && (
            <Button variant="ghost" size="sm" onClick={onDismissAll}>
              Dismiss all
            </Button>
          )}
        </div>
      )}
    </section>
  );
}
