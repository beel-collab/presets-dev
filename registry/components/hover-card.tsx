"use client";

import { PreviewCard } from "@base-ui/react/preview-card";
import type { ReactNode } from "react";
import { cn } from "@/lib/utils";

const move = "duration-250 ease-[cubic-bezier(0.16,1,0.3,1)] data-instant:transition-none motion-reduce:transition-none";

export interface HoverCardProps
  extends Omit<PreviewCard.Root.Props<ReactNode>, "children">,
    Pick<PreviewCard.Positioner.Props, "side" | "align"> {
  /** The text or list with the triggers in it. All of them share one card. */
  children: ReactNode;
  /** For the card. Use it to change the width. */
  className?: string;
}

export function HoverCard({ children, className, side = "top", align = "start", ...props }: HoverCardProps) {
  return (
    <PreviewCard.Root {...props}>
      {({ payload }) => (
        <>
          {children}
          <PreviewCard.Portal>
            <PreviewCard.Positioner
              side={side}
              align={align}
              sideOffset={8}
              collisionPadding={8}
              className={cn(
                "z-50 h-(--positioner-height) w-(--positioner-width) max-w-(--available-width) transition-[top,left,right,bottom,transform]",
                move,
              )}
            >
              <PreviewCard.Popup
                data-slot="hover-card"
                className={cn(
                  "h-(--popup-height,auto) w-72 max-w-(--available-width) origin-(--transform-origin) rounded-xl border border-transparent bg-popover shadow-(--shadow-popup) text-sm text-popover-foreground",
                  "transition-[width,height,opacity,scale] data-ending-style:scale-[0.97] data-ending-style:opacity-0 data-ending-style:duration-150 data-starting-style:scale-[0.97] data-starting-style:opacity-0",
                  move,
                  className,
                )}
              >
                <PreviewCard.Viewport
                  className={cn(
                    // When the card moves to another trigger, the old content leaves before the new one slides in.
                    "relative size-full overflow-clip rounded-[inherit] *:w-full *:p-4 *:transition-[opacity,translate] *:delay-50 *:duration-200 *:data-previous:delay-0 *:data-previous:duration-75 motion-reduce:*:transition-none",
                    "*:data-ending-style:opacity-0 *:data-starting-style:opacity-0 data-[activation-direction~=left]:*:data-starting-style:-translate-x-4 data-[activation-direction~=right]:*:data-starting-style:translate-x-4",
                  )}
                >
                  {payload}
                </PreviewCard.Viewport>
              </PreviewCard.Popup>
            </PreviewCard.Positioner>
          </PreviewCard.Portal>
        </>
      )}
    </PreviewCard.Root>
  );
}

export interface HoverCardTriggerProps extends Omit<PreviewCard.Trigger.Props<ReactNode>, "className" | "payload" | "handle"> {
  className?: string;
  /** What the card shows for this link. It is not rendered until the card opens. */
  card: ReactNode;
}

/** A link with a preview. The preview waits a little, so it does not open when the mouse only passes by. */
export function HoverCardTrigger({ card, className, delay = 500, closeDelay = 200, ...props }: HoverCardTriggerProps) {
  return (
    <PreviewCard.Trigger
      data-slot="hover-card-trigger"
      payload={card}
      delay={delay}
      closeDelay={closeDelay}
      className={cn(
        "rounded-xs font-medium underline decoration-muted-foreground/50 underline-offset-4 outline-ring transition-colors hover:decoration-current focus-visible:outline-2 focus-visible:outline-offset-2 data-popup-open:decoration-current",
        className,
      )}
      {...props}
    />
  );
}
