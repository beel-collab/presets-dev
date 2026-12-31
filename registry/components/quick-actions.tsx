"use client";

import { Menu } from "@base-ui/react/menu";
import type { CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface QuickAction {
  /** One to three words, such as "Add a photo". */
  label: string;
  /** A small SVG. */
  icon: ReactNode;
  onSelect?: () => void;
  /** Goes to a page. Then it is a real link. */
  href?: string;
  disabled?: boolean;
}

export interface QuickActionsProps extends Omit<Menu.Trigger.Props, "className" | "children"> {
  /** What the button is for, such as "Add". Screen readers say it. */
  label: string;
  /** Three to five. The last one is closest to the button, so put the most used one there. */
  actions: QuickAction[];
  /** The button sits in the corner of the screen. Pass "absolute" for the corner of the box around it. */
  className?: string;
  /** Another icon in place of the plus. */
  icon?: ReactNode;
}

/** A round button in the corner that opens a few actions with their names. */
export function QuickActions({ label, actions, icon, className, ...props }: QuickActionsProps) {
  return (
    <Menu.Root>
      <Menu.Trigger
        data-slot="quick-actions"
        aria-label={label}
        className={cn(
          "group/quick fixed end-4 bottom-[max(1rem,env(safe-area-inset-bottom))] z-40 grid size-14 cursor-pointer place-items-center rounded-full bg-primary text-primary-foreground shadow-lg outline-ring select-none",
          "transition-[scale,background-color] duration-150 hover:bg-[color-mix(in_oklab,var(--primary)_88%,var(--primary-foreground))] focus-visible:outline-2 focus-visible:outline-offset-2 active:scale-95 motion-reduce:transition-none motion-reduce:active:scale-100",
          // A shadow larger than any screen lays an even, darker shade over the page while the actions are open. A box that cuts off its content keeps it inside.
          "before:absolute before:inset-0 before:-z-10 before:rounded-full before:opacity-0 before:shadow-[0_0_0_200vmax_color-mix(in_oklab,color-mix(in_oklab,var(--background)_84%,black)_88%,transparent)] before:transition-opacity before:duration-200 data-popup-open:before:opacity-100 motion-reduce:before:transition-none",
          "[&_svg:not([class*='size-'])]:size-6",
          className,
        )}
        {...props}
      >
        <span className={cn("col-start-1 row-start-1 grid transition-[rotate,opacity] duration-250 ease-[cubic-bezier(0.16,1,0.3,1)] motion-reduce:transition-none", icon ? "group-data-popup-open/quick:opacity-0" : "group-data-popup-open/quick:rotate-45")}>
          {icon ?? <Cross />}
        </span>
        {icon && (
          <span className="col-start-1 row-start-1 grid rotate-0 opacity-0 transition-[rotate,opacity] duration-250 ease-[cubic-bezier(0.16,1,0.3,1)] group-data-popup-open/quick:rotate-45 group-data-popup-open/quick:opacity-100 motion-reduce:transition-none">
            <Cross />
          </span>
        )}
      </Menu.Trigger>
      <Menu.Portal>
        {/* The list has room around it, so that the shadows of the rows are not cut off. */}
        <Menu.Positioner side="top" align="end" sideOffset={-4} alignOffset={-16} collisionPadding={0} className="z-50 outline-hidden">
          <Menu.Popup className="group/list flex max-h-(--available-height) max-w-(--available-width) flex-col items-end gap-2 overflow-y-auto p-4 outline-hidden transition-opacity duration-150 data-ending-style:opacity-0 motion-reduce:transition-none">
            {actions.map(({ label: name, icon: picture, onSelect, href, disabled }, index) => {
              const look = {
                // The one next to the button comes first, and the others follow upwards.
                style: { "--turn": `${(actions.length - 1 - index) * 30}ms` } as CSSProperties,
                className: cn(
                  "me-1 flex h-11 max-w-full shrink-0 cursor-pointer items-center gap-3 rounded-full border bg-popover shadow-md ps-4 pe-1.5 text-base font-medium text-popover-foreground outline-hidden select-none sm:text-sm",
                  "data-highlighted:bg-accent data-highlighted:border-foreground data-disabled:cursor-not-allowed data-disabled:text-muted-foreground",
                  "origin-bottom-right transition-[opacity,translate,scale] delay-(--turn) duration-250 ease-[cubic-bezier(0.16,1,0.3,1)] rtl:origin-bottom-left motion-reduce:transition-none",
                  "group-data-ending-style/list:translate-y-2 group-data-ending-style/list:delay-0 group-data-ending-style/list:duration-150 group-data-starting-style/list:translate-y-4 group-data-starting-style/list:scale-90 group-data-starting-style/list:opacity-0",
                  "[&_svg:not([class*='size-'])]:size-4.5",
                ),
              };
              const face = (
                <>
                  <span className="min-w-0 truncate">{name}</span>
                  <span className="grid size-9 shrink-0 place-items-center rounded-full bg-secondary text-secondary-foreground">{picture}</span>
                </>
              );
              return href && !disabled ? (
                <Menu.LinkItem key={name} href={href} label={name} closeOnClick onClick={onSelect} {...look}>
                  {face}
                </Menu.LinkItem>
              ) : (
                <Menu.Item key={name} label={name} disabled={disabled} onClick={onSelect} {...look}>
                  {face}
                </Menu.Item>
              );
            })}
          </Menu.Popup>
        </Menu.Positioner>
      </Menu.Portal>
    </Menu.Root>
  );
}

function Cross() {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
      <path d="M12 5v14M5 12h14" />
    </svg>
  );
}
