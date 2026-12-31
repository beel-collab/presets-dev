"use client";

import { Dialog } from "@base-ui/react/dialog";
import { createContext, type KeyboardEvent, type ReactNode, use, useImperativeHandle, useLayoutEffect, useRef, useState } from "react";
import { Button } from "@/components/presets/button";
import type { Photo } from "@/components/presets/photo-viewer-picture";
import { Stage, type StageHandle } from "@/components/presets/photo-viewer-stage";
import { cn } from "@/lib/utils";

export type { Photo };

interface Viewer {
  photos: Photo[];
  /** Remembers which small picture belongs to which number. Gives back a function that forgets it. */
  register: (element: HTMLElement, index: number) => () => void;
}

const ViewerContext = createContext<Viewer | null>(null);

export interface PhotoViewerProps {
  photos: Photo[];
  /** What the pictures are, such as "Pictures of the mug". Screen readers say it when it opens. */
  label?: string;
  /** The number of the picture that shows, from 0. */
  index?: number;
  defaultIndex?: number;
  onIndexChange?: (index: number) => void;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** The page with the small pictures. */
  children?: ReactNode;
}

/** Shows pictures large over the page. Put it around the small pictures that open it. */
export function PhotoViewer({ photos, label = "Pictures", index: controlledIndex, defaultIndex = 0, onIndexChange, open: controlledOpen, defaultOpen = false, onOpenChange, children }: PhotoViewerProps) {
  const [ownIndex, setOwnIndex] = useState(defaultIndex);
  const [ownOpen, setOwnOpen] = useState(defaultOpen);
  const [zoomedAt, setZoomedAt] = useState<number>();
  const [triggers] = useState(() => new Map<Element, number>());
  const opener = useRef<Element>(undefined);
  const popup = useRef<HTMLDivElement>(null);
  const closeButton = useRef<HTMLButtonElement>(null);
  const stage = useRef<StageHandle>(null);

  const last = photos.length - 1;
  const index = Math.min(Math.max(controlledIndex ?? ownIndex, 0), Math.max(last, 0));
  const open = (controlledOpen ?? ownOpen) && photos.length > 0;
  const photo = photos[index];
  const many = photos.length > 1;
  const hasCaption = photos.some(({ caption }) => caption);
  const isZoomed = zoomedAt === index;

  function show(next: number) {
    if (next === index || next < 0 || next > last) return;
    setOwnIndex(next);
    onIndexChange?.(next);
  }
  function setOpen(next: boolean) {
    setZoomedAt(undefined);
    setOwnOpen(next);
    onOpenChange?.(next);
  }

  function register(element: HTMLElement, at: number) {
    triggers.set(element, at);
    return () => {
      triggers.delete(element);
    };
  }
  function findSmall(at: number) {
    // The one that was pressed comes first. Another one with the same picture will do, when it can be seen.
    const all = [...triggers].flatMap(([element, number]) => (number === at ? [element] : [])).sort((a, b) => Number(b === opener.current) - Number(a === opener.current));
    return all
      .map((element) => element.querySelector<HTMLElement>("img") ?? (element as HTMLElement))
      .find((small) => {
        const box = small.getBoundingClientRect();
        return box.width > 0 && box.bottom > 0 && box.right > 0 && box.top < innerHeight && box.left < innerWidth;
      });
  }

  function press(event: KeyboardEvent) {
    if (event.altKey || event.ctrlKey || event.metaKey) return;
    const arrows: Record<string, [number, number]> = { ArrowLeft: [1, 0], ArrowRight: [-1, 0], ArrowUp: [0, 1], ArrowDown: [0, -1] };
    const arrow = arrows[event.key];
    if (arrow && isZoomed) stage.current?.move(arrow[0] * 120, arrow[1] * 120);
    else if (event.key === "ArrowLeft") show(index - 1);
    else if (event.key === "ArrowRight") show(index + 1);
    else if (event.key === "Home") show(0);
    else if (event.key === "End") show(last);
    else if (event.key === "+" || event.key === "=") stage.current?.zoomBy(1.5);
    else if (event.key === "-") stage.current?.zoomBy(1 / 1.5);
    else if (event.key === "0" && isZoomed) stage.current?.toggleZoom();
    else return;
    event.preventDefault();
  }

  // The bars step aside for a pull, and when it closes.
  const bar = "transition-opacity duration-200 group-data-ending-style/viewer:opacity-0 group-data-pulled/viewer:opacity-0 group-data-starting-style/viewer:opacity-0 motion-reduce:transition-none";
  const round = "pointer-events-auto rounded-full pointer-coarse:size-11";
  const step = (by: 1 | -1) => (
    <Button
      variant="secondary"
      size="icon"
      aria-label={by > 0 ? "Next picture" : "Previous picture"}
      disabled={!photos[index + by]}
      focusableWhenDisabled
      onClick={() => show(index + by)}
      className={cn(round, "sm:absolute sm:top-1/2 sm:size-11 sm:-translate-y-1/2", by > 0 ? "sm:right-4" : "sm:left-4")}
    >
      <Icon path={by > 0 ? "m9 6 6 6-6 6" : "m15 6-6 6 6 6"} />
    </Button>
  );

  return (
    <ViewerContext value={{ photos, register }}>
      <Dialog.Root
        open={open}
        onOpenChange={(next, { trigger }) => {
          if (next) {
            opener.current = trigger;
            const at = trigger && triggers.get(trigger);
            if (at !== undefined) show(at);
          }
          setOpen(next);
        }}
      >
        {children}
        <Dialog.Portal>
          <Dialog.Popup
            ref={popup}
            data-slot="photo-viewer"
            data-zoomed={isZoomed || undefined}
            initialFocus={(type) => (type === "keyboard" ? closeButton.current : popup.current)}
            onKeyDown={press}
            // Dark in both themes, so the picture is the brightest thing on the screen.
            className={cn(
              "dark group/viewer fixed inset-0 z-50 overflow-hidden text-sm text-foreground outline-hidden",
              "bg-[color-mix(in_oklab,var(--background)_calc(100%-100%*var(--pulled,0)),transparent)] transition-[background-color] duration-300 data-ending-style:bg-transparent data-pulled:not-data-ending-style:transition-none data-starting-style:bg-transparent motion-reduce:transition-none",
              "[--bottom:5.5rem] [--side:0.75rem] [--top:4.25rem] sm:[--side:5rem] pointer-coarse:[--top:4.75rem]",
              many || hasCaption ? "sm:[--bottom:4.5rem]" : "[--bottom:1.5rem]",
              // On a phone the text has a place of its own between the picture and the arrows.
              many && hasCaption && "max-sm:[--bottom:9rem]",
            )}
          >
            <Dialog.Title className="sr-only">{label}</Dialog.Title>
            {photo && (
              <Stage
                ref={stage}
                photos={photos}
                index={index}
                open={open}
                findSmall={findSmall}
                onZoomed={(zoomed) => setZoomedAt(zoomed ? index : undefined)}
                onStep={(by) => show(index + by)}
                onClose={() => setOpen(false)}
              />
            )}
            <div className={cn("pointer-events-none absolute inset-x-0 top-0 flex items-center gap-2 p-4 pt-[max(1rem,env(safe-area-inset-top))]", bar)}>
              {many && (
                <span aria-hidden="true" className="rounded-full bg-secondary px-3 py-1.5 font-medium tabular-nums">
                  {index + 1} of {photos.length}
                </span>
              )}
              <Button
                variant="secondary"
                size="icon"
                aria-label={isZoomed ? "Zoom out" : "Zoom in"}
                onClick={() => stage.current?.toggleZoom()}
                className={cn(round, "ml-auto group-has-[[data-current]_[data-failed]]/viewer:invisible")}
              >
                <Icon path={`M11 4a7 7 0 1 1 0 14 7 7 0 0 1 0-14M20 20l-4-4M8 11h6${isZoomed ? "" : "M11 8v6"}`} />
              </Button>
              <Dialog.Close ref={closeButton} render={<Button variant="secondary" size="icon" aria-label="Close" className={round} />}>
                <Icon path="M18 6 6 18M6 6l12 12" />
              </Dialog.Close>
            </div>
            <div className={cn("pointer-events-none absolute inset-x-0 bottom-0 flex items-center justify-between gap-3 p-4 pb-[max(1rem,env(safe-area-inset-bottom))] sm:static", bar)}>
              {many && step(-1)}
              {many && <span className="ml-auto sm:contents">{step(1)}</span>}
            </div>
            {photo?.caption && (
              <div className={cn("pointer-events-none absolute inset-x-3 inset-y-0 flex flex-col pb-[max(1rem,env(safe-area-inset-bottom))] sm:inset-x-20", many && "max-sm:pb-[calc(4rem+max(1rem,env(safe-area-inset-bottom)))]", bar)}>
                {/* As high as the picture ends. It gives way when the text needs more room. */}
                <span className="min-h-0 shrink" style={{ flexBasis: photo.width && photo.height ? captionTop(photo.width, photo.height) : "100%" }} />
                <p className={cn("mx-auto max-h-[30dvh] w-fit max-w-2xl shrink-0 overflow-y-auto rounded-lg bg-background/85 px-2 py-1 text-center text-sm leading-5.5 text-pretty whitespace-pre-line wrap-anywhere transition-opacity duration-200 motion-reduce:transition-none sm:text-base", isZoomed ? "opacity-0" : "pointer-events-auto")}>
                  {photo.caption}
                </p>
              </div>
            )}
            <p role="status" className="sr-only">
              {many && `Picture ${index + 1} of ${photos.length}`}
            </p>
          </Dialog.Popup>
        </Dialog.Portal>
      </Dialog.Root>
    </ViewerContext>
  );
}

/** Where the text starts: close under the picture, which is in the middle of its place and as large as it allows. */
function captionTop(width: number, height: number) {
  const place = "(100dvh - var(--top) - var(--bottom))";
  const shape = width / height;
  return `calc(var(--top) + ${place} / 2 + min(100vw - 2 * var(--side), ${place} * ${shape}, max(30rem, ${width}px)) / ${shape * 2} + 0.5rem)`;
}

export interface PhotoViewerTriggerProps extends Omit<Dialog.Trigger.Props, "className" | "handle" | "payload"> {
  /** Which picture it opens, from 0. */
  index?: number;
  className?: string;
}

/** The small picture on the page. Without children it shows the picture itself, cut to fill the button. */
export function PhotoViewerTrigger({ index = 0, className, children, ref, ...props }: PhotoViewerTriggerProps) {
  const viewer = use(ViewerContext);
  if (!viewer) throw new Error("Put this inside a PhotoViewer.");
  const { photos, register } = viewer;
  const button = useRef<HTMLButtonElement>(null);
  useImperativeHandle(ref, () => button.current!, []);
  const photo = photos[index];

  useLayoutEffect(() => (button.current ? register(button.current, index) : undefined));

  return (
    <Dialog.Trigger
      ref={button}
      data-slot="photo-viewer-trigger"
      className={cn("block cursor-zoom-in overflow-hidden rounded-lg bg-muted outline-ring focus-visible:outline-2 focus-visible:outline-offset-2", className)}
      {...props}
    >
      {children ?? <img src={photo?.preview ?? photo?.src} alt={photo?.alt ?? ""} draggable={false} className="size-full object-cover" />}
    </Dialog.Trigger>
  );
}

function Icon({ path }: { path: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={path} />
    </svg>
  );
}
