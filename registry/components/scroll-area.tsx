import { ScrollArea as BaseScrollArea } from "@base-ui/react/scroll-area";
import type { Ref } from "react";
import { cn } from "@/lib/utils";

export interface ScrollAreaProps extends Omit<BaseScrollArea.Root.Props, "className" | "overflowEdgeThreshold"> {
  /** Give it a height or a max height here, or a width when it scrolls sideways. */
  className?: string;
  orientation?: "vertical" | "horizontal" | "both";
  /** Fades the edges that have more behind them. */
  fade?: boolean;
  /** Names the area for screen readers, such as "Version history". */
  label?: string;
  /** The element that scrolls, to scroll it from code. */
  viewportRef?: Ref<HTMLDivElement>;
}

export function ScrollArea({ className, orientation = "vertical", fade = true, label, viewportRef, children, ...props }: ScrollAreaProps) {
  const sideways = orientation !== "vertical";

  return (
    <BaseScrollArea.Root
      data-slot="scroll-area"
      className={cn(
        "relative flex min-h-0 min-w-0 flex-col overflow-hidden",
        // The outline sits here, because the fade would cut it off on the part that scrolls.
        "outline-ring has-[>[data-slot=scroll-area-viewport]:focus-visible]:outline-2 has-[>[data-slot=scroll-area-viewport]:focus-visible]:-outline-offset-2",
        className,
      )}
      {...props}
    >
      <BaseScrollArea.Viewport
        ref={viewportRef}
        data-slot="scroll-area-viewport"
        data-fade={fade ? orientation : undefined}
        role={label ? "region" : undefined}
        aria-label={label}
        className={cn("min-h-0 flex-1 overscroll-contain outline-hidden", orientation === "vertical" && "overflow-x-hidden!", orientation === "horizontal" && "overflow-y-hidden!")}
      >
        {/* Without this, long words in a vertical list would make it wider instead of being cut off. */}
        <BaseScrollArea.Content style={{ minWidth: sideways ? "fit-content" : 0 }}>{children}</BaseScrollArea.Content>
      </BaseScrollArea.Viewport>
      {orientation !== "horizontal" && <Scrollbar />}
      {sideways && <Scrollbar orientation="horizontal" />}
      {orientation === "both" && <BaseScrollArea.Corner />}
      {fade && (
        <style href="presets-scroll-area" precedence="default">
          {fadeStyles}
        </style>
      )}
    </BaseScrollArea.Root>
  );
}

function Scrollbar({ orientation = "vertical" }: { orientation?: "vertical" | "horizontal" }) {
  return (
    <BaseScrollArea.Scrollbar
      orientation={orientation}
      data-slot="scroll-area-scrollbar"
      className={cn(
        "group/bar z-10 flex p-0.75 opacity-0 transition-opacity duration-300 select-none data-hovering:opacity-100 data-hovering:duration-150 data-scrolling:opacity-100 data-scrolling:duration-0 motion-reduce:transition-none",
        orientation === "vertical" ? "w-3 justify-end" : "h-3 items-end",
      )}
    >
      <BaseScrollArea.Thumb
        className={cn(
          "rounded-full bg-muted-foreground/50 transition-[width,height,background-color] duration-150 group-hover/bar:bg-muted-foreground/70 active:bg-muted-foreground motion-reduce:transition-none",
          // Gets thicker under the mouse, so it is easy to hold.
          orientation === "vertical" ? "min-h-6 w-1 group-hover/bar:w-1.5 active:w-1.5" : "h-1 min-w-6 group-hover/bar:h-1.5 active:h-1.5",
        )}
      />
    </BaseScrollArea.Scrollbar>
  );
}

// The size of each fade is the distance to that edge, up to 2.5rem. So there is no fade where there is nothing more.
// Browsers with scroll-driven animations do it without JavaScript. The others use the distances from Base UI.
const fadeStyles = `
@property --fade-top { syntax: "<length>"; inherits: false; initial-value: 0px; }
@property --fade-bottom { syntax: "<length>"; inherits: false; initial-value: 0px; }
@property --fade-left { syntax: "<length>"; inherits: false; initial-value: 0px; }
@property --fade-right { syntax: "<length>"; inherits: false; initial-value: 0px; }
@keyframes fade-top { to { --fade-top: 2.5rem; } }
@keyframes fade-bottom { from { --fade-bottom: 2.5rem; } to { --fade-bottom: 0px; } }
@keyframes fade-left { to { --fade-left: 2.5rem; } }
@keyframes fade-right { from { --fade-right: 2.5rem; } to { --fade-right: 0px; } }
[data-slot="scroll-area-viewport"][data-fade] {
  --fade-top: min(2.5rem, var(--scroll-area-overflow-y-start, 0px));
  --fade-bottom: min(2.5rem, var(--scroll-area-overflow-y-end, 0px));
  --fade-left: min(2.5rem, var(--scroll-area-overflow-x-start, 0px));
  --fade-right: min(2.5rem, var(--scroll-area-overflow-x-end, 0px));
  mask-image:
    linear-gradient(to bottom, transparent, #000 var(--fade-top), #000 calc(100% - var(--fade-bottom)), transparent),
    linear-gradient(to right, transparent, #000 var(--fade-left), #000 calc(100% - var(--fade-right)), transparent);
  mask-composite: intersect;
}
@supports (animation-timeline: scroll()) {
  [data-slot="scroll-area-viewport"][data-fade] {
    --fade-top: 0px; --fade-bottom: 0px; --fade-left: 0px; --fade-right: 0px;
    animation: fade-top linear both, fade-bottom linear both, fade-left linear both, fade-right linear both;
    animation-timeline: scroll(self block), scroll(self block), scroll(self inline), scroll(self inline);
    animation-range: 0 2.5rem, calc(100% - 2.5rem) 100%, 0 2.5rem, calc(100% - 2.5rem) 100%;
  }
}`;
