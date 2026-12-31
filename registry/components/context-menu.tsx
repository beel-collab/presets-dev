import { ContextMenu as BaseContextMenu } from "@base-ui/react/context-menu";
import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

type WithClassName<Props> = Omit<Props, "className"> & { className?: string };

export const ContextMenu = BaseContextMenu.Root;

// The items are the ones of the dropdown menu. So both menus look the same, and one list of items works in both.
export {
  DropdownMenuCheckbox as ContextMenuCheckbox,
  DropdownMenuGroup as ContextMenuGroup,
  DropdownMenuItem as ContextMenuItem,
  DropdownMenuLabel as ContextMenuLabel,
  DropdownMenuLink as ContextMenuLink,
  DropdownMenuSeparator as ContextMenuSeparator,
} from "@/components/presets/dropdown-menu";

/** The area people right click or press for a moment. */
export function ContextMenuTrigger({ className, ...props }: WithClassName<BaseContextMenu.Trigger.Props>) {
  return (
    <BaseContextMenu.Trigger
      data-slot="context-menu-trigger"
      // On a phone, a long press would select the text.
      className={cn("pointer-coarse:select-none", className)}
      {...props}
    />
  );
}

const popup = cn(
  "max-h-(--available-height) min-w-44 origin-(--transform-origin) overflow-y-auto rounded-lg border border-transparent bg-popover shadow-(--shadow-popup) p-1 text-popover-foreground outline-hidden",
  "transition-[opacity,scale] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] data-ending-style:scale-[0.98] data-ending-style:opacity-0 data-ending-style:duration-100 data-starting-style:scale-[0.95] data-starting-style:opacity-0 motion-reduce:transition-none",
);

export function ContextMenuContent({ className, ...props }: WithClassName<BaseContextMenu.Popup.Props>) {
  return (
    <BaseContextMenu.Portal>
      <BaseContextMenu.Positioner collisionPadding={8} className="z-50 outline-hidden">
        <BaseContextMenu.Popup data-slot="context-menu-content" className={cn(popup, className)} {...props} />
      </BaseContextMenu.Positioner>
    </BaseContextMenu.Portal>
  );
}

export interface ContextMenuSubProps {
  /** The words on the item that opens the submenu. */
  label: ReactNode;
  /** The items inside. */
  children: ReactNode;
  disabled?: boolean;
  /** For the menu that opens. */
  className?: string;
}

/** An item that opens more items next to it. Also works in a dropdown menu. */
export function ContextMenuSub({ label, children, disabled, className }: ContextMenuSubProps) {
  return (
    <BaseContextMenu.SubmenuRoot disabled={disabled}>
      <BaseContextMenu.SubmenuTrigger
        data-slot="context-menu-sub"
        className={cn(
          "flex cursor-pointer items-center justify-between gap-4 rounded-md px-2.5 py-1.5 text-base pointer-coarse:min-h-11 outline-hidden select-none sm:text-sm",
          "data-highlighted:bg-accent data-highlighted:text-accent-foreground data-popup-open:bg-accent data-disabled:cursor-not-allowed data-disabled:opacity-50",
        )}
      >
        {label}
        <svg viewBox="0 0 24 24" className="-mr-1 size-4 shrink-0 text-muted-foreground" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="m9 6 6 6-6 6" />
        </svg>
      </BaseContextMenu.SubmenuTrigger>
      <BaseContextMenu.Portal>
        {/* Lines up the first item with the one that opened it. */}
        <BaseContextMenu.Positioner sideOffset={2} alignOffset={-5} collisionPadding={8} className="z-50 outline-hidden">
          <BaseContextMenu.Popup data-slot="context-menu-content" className={cn(popup, className)}>
            {children}
          </BaseContextMenu.Popup>
        </BaseContextMenu.Positioner>
      </BaseContextMenu.Portal>
    </BaseContextMenu.SubmenuRoot>
  );
}

/** Shows the keys for an action, at the right of its item. It does not listen for them. A phone has no keys, so it is hidden there. */
export function ContextMenuShortcut({ className, ...props }: ComponentProps<"span">) {
  return <span data-slot="context-menu-shortcut" className={cn("ml-auto pl-5 text-xs text-muted-foreground pointer-coarse:hidden", className)} {...props} />;
}
