import { Menu } from "@base-ui/react/menu";
import { cn } from "@/lib/utils";

type WithClassName<Props> = Omit<Props, "className"> & { className?: string };

const item = [
  "flex cursor-pointer items-center gap-2.5 rounded-md px-2.5 py-1.5 text-base pointer-coarse:min-h-11 outline-hidden select-none sm:text-sm",
  "data-highlighted:bg-accent data-highlighted:text-accent-foreground data-disabled:cursor-not-allowed data-disabled:opacity-50",
  "[&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
];
const quietIcon = "[&_svg:not([class*='text-'])]:text-muted-foreground";

export const DropdownMenu = Menu.Root;
export const DropdownMenuTrigger = Menu.Trigger;
export const DropdownMenuGroup = Menu.Group;

export interface DropdownMenuContentProps
  extends WithClassName<Menu.Popup.Props>,
    Pick<Menu.Positioner.Props, "side" | "align"> {}

export function DropdownMenuContent({ className, side = "bottom", align = "start", ...props }: DropdownMenuContentProps) {
  return (
    <Menu.Portal>
      <Menu.Positioner side={side} align={align} sideOffset={4} className="z-50 outline-hidden">
        <Menu.Popup
          data-slot="dropdown-menu-content"
          className={cn(
            "max-h-(--available-height) min-w-44 origin-(--transform-origin) overflow-y-auto rounded-lg border border-transparent bg-popover shadow-(--shadow-popup) p-1 text-popover-foreground outline-hidden",
            "transition-[opacity,scale] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] data-ending-style:scale-[0.98] data-ending-style:opacity-0 data-ending-style:duration-100 data-starting-style:scale-[0.95] data-starting-style:opacity-0 motion-reduce:transition-none",
            className,
          )}
          {...props}
        />
      </Menu.Positioner>
    </Menu.Portal>
  );
}

export interface DropdownMenuItemProps extends WithClassName<Menu.Item.Props> {
  /** Use destructive for actions that delete something. */
  variant?: "default" | "destructive";
}

export function DropdownMenuItem({ className, variant = "default", ...props }: DropdownMenuItemProps) {
  return (
    <Menu.Item
      data-slot="dropdown-menu-item"
      className={cn(item, variant === "destructive" ? "text-red-ink data-highlighted:bg-red-soft data-highlighted:text-red-ink" : quietIcon, className)}
      {...props}
    />
  );
}

/** An item that goes to another page. It is a real link, so it can open in a new tab. */
export function DropdownMenuLink({ className, closeOnClick = true, ...props }: WithClassName<Menu.LinkItem.Props>) {
  return <Menu.LinkItem data-slot="dropdown-menu-link" closeOnClick={closeOnClick} className={cn(item, quietIcon, className)} {...props} />;
}

/** An item that turns something on or off. The menu stays open, so people can change several. */
export function DropdownMenuCheckbox({ className, children, ...props }: WithClassName<Menu.CheckboxItem.Props>) {
  return (
    <Menu.CheckboxItem data-slot="dropdown-menu-checkbox" className={cn(item, quietIcon, "justify-between gap-4", className)} {...props}>
      {children}
      <Menu.CheckboxItemIndicator keepMounted className="shrink-0 data-unchecked:invisible">
        <svg className="text-foreground" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M20 6 9 17l-5-5" />
        </svg>
      </Menu.CheckboxItemIndicator>
    </Menu.CheckboxItem>
  );
}

export function DropdownMenuLabel({ className, ...props }: WithClassName<Menu.GroupLabel.Props>) {
  return (
    <Menu.GroupLabel
      data-slot="dropdown-menu-label"
      className={cn("px-2.5 py-1.5 text-xs font-medium text-muted-foreground", className)}
      {...props}
    />
  );
}

export function DropdownMenuSeparator({ className, ...props }: WithClassName<Menu.Separator.Props>) {
  return <Menu.Separator data-slot="dropdown-menu-separator" className={cn("-mx-1 my-1 h-px bg-border", className)} {...props} />;
}
