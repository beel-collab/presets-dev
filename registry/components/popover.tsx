import { Popover as BasePopover } from "@base-ui/react/popover";
import { cn } from "@/lib/utils";

type WithClassName<Props> = Omit<Props, "className"> & { className?: string };

export const Popover = BasePopover.Root;
export const PopoverTrigger = BasePopover.Trigger;
export const PopoverClose = BasePopover.Close;

export interface PopoverContentProps
  extends WithClassName<BasePopover.Popup.Props>,
    Pick<BasePopover.Positioner.Props, "side" | "align" | "anchor"> {}

export function PopoverContent({ className, side = "bottom", align = "center", anchor, ...props }: PopoverContentProps) {
  return (
    <BasePopover.Portal>
      <BasePopover.Positioner side={side} align={align} anchor={anchor} sideOffset={6} collisionPadding={8} className="z-50">
        <BasePopover.Popup
          data-slot="popover-content"
          className={cn(
            "max-h-(--available-height) w-72 max-w-(--available-width) origin-(--transform-origin) overflow-y-auto rounded-xl border border-transparent bg-popover shadow-(--shadow-popup) p-4 text-sm text-popover-foreground outline-ring focus-visible:outline-2",
            "transition-[opacity,scale] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] data-ending-style:scale-[0.97] data-ending-style:opacity-0 data-ending-style:duration-100 data-starting-style:scale-[0.95] data-starting-style:opacity-0 motion-reduce:transition-none",
            className,
          )}
          {...props}
        />
      </BasePopover.Positioner>
    </BasePopover.Portal>
  );
}

export function PopoverTitle({ className, ...props }: WithClassName<BasePopover.Title.Props>) {
  return <BasePopover.Title data-slot="popover-title" className={cn("font-semibold", className)} {...props} />;
}

export function PopoverDescription({ className, ...props }: WithClassName<BasePopover.Description.Props>) {
  return <BasePopover.Description data-slot="popover-description" className={cn("mt-1 text-muted-foreground", className)} {...props} />;
}
