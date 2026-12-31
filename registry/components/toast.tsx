"use client";

import { Toast } from "@base-ui/react/toast";
import type { ReactNode } from "react";
import { Button } from "@/components/presets/button";
import { cn } from "@/lib/utils";

const manager = Toast.createToastManager();

export interface ToastOptions {
  /** One more line, only when the title is not enough. */
  description?: ReactNode;
  /** Adds an icon. Errors stay until people close them. */
  type?: "success" | "error";
  /** A button, such as Undo. Pressing it also closes the message. */
  action?: { label: string; onClick: () => void };
  /** How long it stays, in milliseconds. 0 keeps it until people close it. */
  timeout?: number;
}

/** Shows a short message in the corner. Call it from an event, such as a click. */
export function toast(title: string, { description, type, action, timeout }: ToastOptions = {}) {
  const id: string = manager.add({
    title,
    description,
    type,
    priority: type === "error" ? "high" : "low",
    // People need more time to read a message and reach its button.
    timeout: timeout ?? (type === "error" ? 0 : action ? 10_000 : 5_000),
    actionProps: action && {
      children: action.label,
      onClick: () => {
        action.onClick();
        manager.close(id);
      },
    },
  });
  return id;
}

const icons = {
  success: "M20 6 9 17l-5-5",
  error: "M12 7v6M12 17h.01",
};

function Messages() {
  const { toasts } = Toast.useToastManager();
  return toasts.map((item) => (
    <Toast.Root
      key={item.id}
      toast={item}
      data-slot="toast"
      className={cn(
        // New messages stack in front. The stack spreads out when people point at it or focus it.
        "absolute right-0 bottom-0 z-[calc(1000-var(--toast-index))] w-full origin-bottom rounded-xl border border-transparent bg-popover shadow-(--shadow-popup) text-popover-foreground outline-ring select-none focus-visible:outline-2",
        "h-(--height) [--height:var(--toast-frontmost-height,var(--toast-height))] [--scale:calc(1-var(--toast-index)*0.06)]",
        "[transform:translate(var(--toast-swipe-movement-x),calc(var(--toast-swipe-movement-y)-var(--toast-index)*0.75rem-(1-var(--scale))*var(--height)))_scale(var(--scale))]",
        "[--spread:calc((var(--toast-offset-y)+var(--toast-index)*0.75rem)*-1+var(--toast-swipe-movement-y))] data-expanded:h-(--toast-height) data-expanded:[transform:translate(var(--toast-swipe-movement-x),var(--spread))]",
        "transition-[transform,opacity,height] duration-400 ease-[cubic-bezier(0.22,1,0.36,1)] data-swiping:transition-none motion-reduce:transition-none",
        // Keeps the pointer inside the stack between two messages.
        "after:absolute after:inset-x-0 after:top-full after:h-3.5",
        "data-ending-style:opacity-0 data-limited:opacity-0 data-starting-style:opacity-0 data-starting-style:[transform:translateY(100%)]",
        "data-ending-style:not-data-limited:not-data-swipe-direction:[transform:translateY(100%)]",
        "data-ending-style:data-[swipe-direction=down]:[transform:translateY(calc(var(--toast-swipe-movement-y)+100%))]",
        "data-ending-style:data-[swipe-direction=right]:[transform:translate(calc(var(--toast-swipe-movement-x)+100%),var(--spread))]",
      )}
    >
      <Toast.Content className="flex items-start gap-3 overflow-hidden p-4 transition-opacity duration-200 data-behind:opacity-0 data-expanded:opacity-100">
        {item.type && item.type in icons && (
          <span
            className={cn(
              "-my-1 grid size-7 shrink-0 place-items-center rounded-full",
              item.type === "error" ? "bg-red-soft text-red-ink" : "bg-green-soft text-green-ink",
            )}
          >
            <svg viewBox="0 0 24 24" className="size-4" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d={icons[item.type as keyof typeof icons]} />
            </svg>
          </span>
        )}
        <div className="min-w-0 flex-1 text-sm">
          <Toast.Title render={<p />} className="leading-5 font-medium" />
          <Toast.Description className="mt-1 text-xs text-muted-foreground" />
        </div>
        <Toast.Action render={<Button variant="secondary" size="sm" className="-my-1.5" />} />
        <Toast.Close
          aria-label="Close"
          render={<Button variant="ghost" size="icon" className="-my-1.5 -mr-1.5 size-8 text-muted-foreground" />}
        >
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
            <path d="M18 6 6 18M6 6l12 12" />
          </svg>
        </Toast.Close>
      </Toast.Content>
    </Toast.Root>
  ));
}

/** Where the messages show up. Add it once, in the root layout. */
export function Toaster() {
  return (
    <Toast.Provider toastManager={manager}>
      <Toast.Portal>
        <Toast.Viewport className="fixed right-4 bottom-4 z-50 w-[calc(100vw-2rem)] outline-ring focus-visible:outline-2 focus-visible:outline-offset-4 sm:right-6 sm:bottom-6 sm:w-96">
          <Messages />
        </Toast.Viewport>
      </Toast.Portal>
    </Toast.Provider>
  );
}
