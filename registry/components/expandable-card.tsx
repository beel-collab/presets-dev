"use client";

import { Dialog } from "@base-ui/react/dialog";
import { type ComponentProps, type MouseEvent, type ReactNode, useCallback, useEffect, useEffectEvent, useId, useRef, useState } from "react";
import { Button } from "@/components/presets/button";
import { cn } from "@/lib/utils";

const isStill = () => matchMedia("(prefers-reduced-motion: reduce)").matches;
const ease = "cubic-bezier(0.3,0.75,0.1,1)";

/** The panel starts as the card: same place, same size, same words. From there it grows. */
function grow(card: HTMLElement, panel: HTMLElement, back: boolean) {
  const from = card.getBoundingClientRect();
  const to = panel.getBoundingClientRect();
  const size = from.width / to.width;
  const options: KeyframeAnimationOptions = { duration: back ? 300 : 420, easing: ease, fill: "both" };
  const run = (element: Element, small: Keyframe, large: Keyframe, own?: KeyframeAnimationOptions) => element.animate(back ? [large, small] : [small, large], { ...options, ...own });

  const lines = (element: Element) => Math.round(element.getBoundingClientRect().height / parseFloat(getComputedStyle(element).lineHeight));

  // Everything is measured before the first thing moves.
  const words = ["title", "note"].flatMap((part) => {
    const small = card.querySelector(`[data-part=${part}]`);
    const large = panel.querySelector(`[data-part=${part}]`);
    if (!small || !large) return [];
    const a = small.getBoundingClientRect();
    const b = large.getBoundingClientRect();
    const letters = parseFloat(getComputedStyle(small).fontSize) / parseFloat(getComputedStyle(large).fontSize) / size;
    const transform = `translate(${(a.left - from.left) / size - (b.left - to.left)}px, ${(a.top - from.top) / size - (b.top - to.top)}px) scale(${letters})`;
    return { large, transform, same: lines(small) === lines(large) };
  });
  // A title with more lines in the story would run into the note.
  const apart = words[0]?.same === false;
  const moves = words.map(({ large, transform }, index) =>
    run(large, { transform, opacity: index === 1 && apart ? 0 : 1 }, { transform: "none", opacity: 1 }),
  );
  moves.push(
    run(
      panel,
      {
        transform: `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${size})`,
        clipPath: `inset(0 0 ${to.height - from.height / size}px 0 round ${parseFloat(getComputedStyle(card).borderTopLeftRadius) / size}px)`,
      },
      { transform: "none", clipPath: `inset(0 0 0px 0 round ${getComputedStyle(panel).borderTopLeftRadius})` },
    ),
  );
  const story = panel.querySelector("[data-part=story]");
  if (story) moves.push(run(story, { opacity: 0, transform: "translateY(16px)" }, { opacity: 1, transform: "none" }, back ? { duration: 120 } : { delay: 120, duration: 300 }));
  return moves;
}

export interface ExpandableCardProps extends Omit<ComponentProps<"article">, "title"> {
  title: string;
  /** A small line, such as "Engineering, 5 minutes". */
  note?: ReactNode;
  /** An <img> or a video. It fills a 16:9 box in the card and in the story. */
  picture?: ReactNode;
  /** The address of the story, when it has a page of its own. People can then share it and open it in a new tab. */
  href?: string;
  /** Called when it opens and when it is closed again. */
  onOpenChange?: (open: boolean) => void;
  closeLabel?: string;
  /** The story. */
  children: ReactNode;
}

export function ExpandableCard({ title, note, picture, href, onOpenChange, closeLabel = "Close", className, children, ...props }: ExpandableCardProps) {
  const id = useId();
  const [phase, setPhase] = useState<"closed" | "open" | "closing">("closed");
  const areaRef = useRef<HTMLDivElement>(null);
  const linkRef = useRef<HTMLElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const scrollRef = useRef<HTMLDivElement>(null);
  const movesRef = useRef<Animation[]>([]);

  const enter = useCallback((panel: HTMLDivElement | null) => {
    panelRef.current = panel;
    // React may call this twice. The second time must not measure the first animation.
    for (const move of movesRef.current) move.cancel();
    movesRef.current = [];
    if (panel && !isStill()) movesRef.current = grow(areaRef.current!.firstElementChild as HTMLElement, panel, false);
  }, []);

  function open() {
    if (phase === "closed") setPhase("open");
    onOpenChange?.(true);
  }

  async function leave() {
    if (phase !== "open") return;
    setPhase("closing");
    onOpenChange?.(false);
    const panel = panelRef.current;
    const scroller = scrollRef.current;
    if (panel && scroller && !isStill()) {
      if (movesRef.current.some(({ playState }) => playState === "running")) {
        for (const move of movesRef.current) move.reverse();
      } else {
        // People may be far down in the story. It rolls back to its top on the way.
        const read = Math.min(scroller.scrollTop, scroller.clientHeight);
        scroller.scrollTop = 0;
        movesRef.current = grow(areaRef.current!.firstElementChild as HTMLElement, panel, true);
        if (read) scroller.firstElementChild?.animate({ transform: [`translateY(${-read}px)`, "none"] }, { duration: 220, easing: ease });
      }
      await Promise.all(movesRef.current.map(({ finished }) => finished)).catch(() => {});
    }
    setPhase("closed");
  }

  /** Every way to close goes through the browser history, so the back button does the same. */
  function close() {
    if (history.state?.expandableCard === id) history.back();
    else leave();
  }

  const travel = useEffectEvent((state: { expandableCard?: string } | null) => {
    if (state?.expandableCard === id) open();
    else leave();
  });
  useEffect(() => {
    const onPopState = (event: PopStateEvent) => travel(event.state);
    addEventListener("popstate", onPopState);
    return () => removeEventListener("popstate", onPopState);
  }, []);

  function press(event: MouseEvent) {
    // A new tab or window gets the page of the story.
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey) return;
    event.preventDefault();
    history.pushState({ expandableCard: id }, "", href);
    open();
  }

  const link = "cursor-pointer text-start outline-hidden after:absolute after:inset-0 after:rounded-2xl after:outline-ring focus-visible:after:outline-2 focus-visible:after:outline-offset-2";
  const frame = "aspect-video w-full overflow-hidden bg-muted *:size-full *:object-cover";

  return (
    <div ref={areaRef} className="contents">
      <article
        data-slot="expandable-card"
        className={cn("relative overflow-clip rounded-2xl border border-transparent bg-card shadow-(--shadow-box) transition-shadow duration-200 hover:shadow-(--shadow-popup) motion-reduce:transition-none [overflow-clip-margin:4px]", phase !== "closed" && "invisible", className)}
        {...props}
      >
        {picture && <div className={cn(frame, "rounded-t-[0.9375rem]")}>{picture}</div>}
        <div className="p-4">
          <h3 className="text-lg leading-6 font-semibold text-balance">
            {href ? (
              <a ref={linkRef as never} href={href} aria-haspopup="dialog" onClick={press} className={link}>
                <span data-part="title" className="inline-block">
                  {title}
                </span>
              </a>
            ) : (
              <button ref={linkRef as never} type="button" aria-haspopup="dialog" onClick={press} className={link}>
                <span data-part="title" className="inline-block">
                  {title}
                </span>
              </button>
            )}
          </h3>
          {note && (
            <p className="mt-1 text-sm text-muted-foreground">
              <span data-part="note" className="inline-block">
                {note}
              </span>
            </p>
          )}
        </div>
      </article>

      <Dialog.Root open={phase !== "closed"} onOpenChange={(next) => !next && close()}>
        <Dialog.Portal>
          <Dialog.Backdrop
            className={cn("fixed inset-0 z-50 bg-black/50 transition-opacity duration-300 data-starting-style:opacity-0 motion-reduce:transition-none", phase === "closing" && "opacity-0")}
          />
          <Dialog.Popup
            ref={enter}
            initialFocus={scrollRef}
            finalFocus={linkRef}
            data-slot="expandable-card-story"
            className={cn(
              "fixed inset-0 z-50 flex origin-top-left flex-col overflow-hidden bg-card text-card-foreground outline-hidden",
              "sm:inset-x-0 sm:top-[6dvh] sm:bottom-auto sm:mx-auto sm:max-h-[88dvh] sm:w-[min(44rem,100%-3rem)] sm:rounded-3xl",
              phase === "closing" && "pointer-events-none",
            )}
          >
            <div ref={scrollRef} tabIndex={0} role="group" aria-label={title} className={cn("min-h-0 flex-1 overflow-y-auto overscroll-contain rounded-[inherit] outline-ring focus-visible:-outline-offset-2", phase === "open" ? "focus-visible:outline-2" : "outline-hidden")}>
              <div>
                {picture && <div className={frame}>{picture}</div>}
                <div className={cn("px-5 pt-6 pb-12 sm:px-10", !picture && "pe-16 sm:pt-9 sm:pe-20")}>
                  <Dialog.Title className="text-[1.375rem] leading-tight font-semibold text-balance sm:text-[2rem]">
                    <span data-part="title" className="inline-block origin-top-left">
                      {title}
                    </span>
                  </Dialog.Title>
                  {note && (
                    <p className="mt-2 text-muted-foreground">
                      <span data-part="note" className="inline-block origin-top-left">
                        {note}
                      </span>
                    </p>
                  )}
                  <div data-part="story" className="mt-7 space-y-5 text-[1.0625rem] leading-7 text-pretty">
                    {children}
                  </div>
                </div>
              </div>
            </div>
            <Dialog.Close
              render={<Button variant="secondary" size="icon" aria-label={closeLabel} className={cn("absolute end-3 top-3 size-9 pointer-coarse:size-10 rounded-full shadow-sm transition-opacity sm:end-4 sm:top-4 starting:opacity-0", phase === "closing" && "opacity-0")} />}
            >
              <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
                <path d="M18 6 6 18M6 6l12 12" />
              </svg>
            </Dialog.Close>
          </Dialog.Popup>
        </Dialog.Portal>
      </Dialog.Root>
    </div>
  );
}
