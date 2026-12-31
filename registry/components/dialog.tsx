"use client";

import { Dialog as BaseDialog } from "@base-ui/react/dialog";
import type { ComponentProps } from "react";
import { Button } from "@/components/presets/button";
import { cn } from "@/lib/utils";

type WithClassName<Props> = Omit<Props, "className"> & { className?: string };

export const Dialog = BaseDialog.Root;
export const DialogTrigger = BaseDialog.Trigger;
export const DialogClose = BaseDialog.Close;

export interface DialogContentProps extends WithClassName<BaseDialog.Popup.Props> {
  /** Shows the X button in the corner. */
  showCloseButton?: boolean;
}

export function DialogContent({ className, children, showCloseButton = true, ...props }: DialogContentProps) {
  return (
    <BaseDialog.Portal>
      <BaseDialog.Backdrop
        data-slot="dialog-backdrop"
        className="fixed inset-0 z-50 bg-black/50 transition-opacity duration-240 data-ending-style:opacity-0 data-ending-style:duration-150 data-starting-style:opacity-0"
      />
      <BaseDialog.Popup
        data-slot="dialog-content"
        // The X moves along, so it stays in the corner while people scroll a long text.
        onScroll={({ currentTarget }) => {
          currentTarget.style.setProperty("--scrolled", `${currentTarget.scrollTop}px`);
          currentTarget.toggleAttribute("data-scrolled", currentTarget.scrollTop > 0);
        }}
        className={cn(
          "fixed top-1/2 left-1/2 z-50 flex max-h-[calc(100dvh-2rem)] w-[calc(100%-2rem)] max-w-md -translate-x-1/2 -translate-y-1/2 flex-col gap-6 overflow-y-auto rounded-2xl border border-transparent bg-popover shadow-(--shadow-popup) p-5 text-popover-foreground",
          "transition-[opacity,scale] duration-240 ease-[cubic-bezier(0.16,1,0.3,1)] data-ending-style:scale-[0.97] data-ending-style:opacity-0 data-ending-style:duration-150 data-starting-style:scale-[0.95] data-starting-style:opacity-0",
          "outline-ring focus-visible:outline-2 motion-reduce:data-ending-style:scale-100 motion-reduce:data-starting-style:scale-100",
          className,
        )}
        {...props}
      >
        {children}
        {showCloseButton && (
          <BaseDialog.Close
            render={<Button variant="ghost" size="icon" aria-label="Close" className="absolute top-[calc(1.125rem+var(--scrolled,0px))] right-3.5 z-1 rounded-full text-muted-foreground in-data-scrolled:not-hover:bg-popover" />}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </BaseDialog.Close>
        )}
      </BaseDialog.Popup>
    </BaseDialog.Portal>
  );
}

export function DialogHeader({ className, ...props }: ComponentProps<"div">) {
  return <div data-slot="dialog-header" className={cn("flex flex-col gap-1.5 pr-7", className)} {...props} />;
}

export function DialogTitle({ className, ...props }: WithClassName<BaseDialog.Title.Props>) {
  return (
    <BaseDialog.Title data-slot="dialog-title" className={cn("text-lg leading-snug font-semibold", className)} {...props} />
  );
}

export function DialogDescription({ className, ...props }: WithClassName<BaseDialog.Description.Props>) {
  return (
    <BaseDialog.Description
      data-slot="dialog-description"
      className={cn("text-sm text-muted-foreground", className)}
      {...props}
    />
  );
}

export function DialogFooter({ className, ...props }: ComponentProps<"div">) {
  return (
    <div
      data-slot="dialog-footer"
      className={cn("flex flex-col-reverse gap-3 sm:flex-row sm:justify-end", className)}
      {...props}
    />
  );
}
