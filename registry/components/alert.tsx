"use client";

import { type ComponentProps, type ReactNode, useState } from "react";
import { Button } from "@/components/presets/button";
import { useFold } from "@/components/presets/use-fold";
import { cn } from "@/lib/utils";

// Each kind has its own shape too, so people can tell them apart without color.
const kinds = {
  info: { name: "Information", look: "bg-[color-mix(in_oklab,var(--blue-soft)_65%,var(--card))]", icon: "text-info", shape: <circle cx="12" cy="12" r="9" />, mark: "M12 11.5v4.5M12 8h.01" },
  success: { name: "Success", look: "bg-[color-mix(in_oklab,var(--green-soft)_65%,var(--card))]", icon: "text-success", shape: <circle cx="12" cy="12" r="10" fill="currentColor" stroke="none" />, mark: "m8 12.3 2.7 2.7L16 9.5" },
  warning: { name: "Warning", look: "bg-[color-mix(in_oklab,var(--yellow-soft)_65%,var(--card))]", icon: "text-yellow-ink", shape: <path d="M12 4 2.8 19.5h18.4z" fill="currentColor" />, mark: "M12 10v4M12 17h.01" },
  error: { name: "Error", look: "bg-[color-mix(in_oklab,var(--red-soft)_65%,var(--card))]", icon: "text-destructive", shape: <path d="M8.2 2.8h7.6l5.4 5.4v7.6l-5.4 5.4H8.2l-5.4-5.4V8.2z" fill="currentColor" stroke="none" />, mark: "M12 7.5v5M12 16h.01" },
};

export interface AlertProps extends Omit<ComponentProps<"div">, "title" | "ref"> {
  type?: keyof typeof kinds;
  /** What happened, in one short sentence. */
  title: ReactNode;
  /** One or two buttons. They sit at the end, or under the text when there is no room. */
  action?: ReactNode;
  /** Adds a close button. */
  closable?: boolean;
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export function Alert({
  type = "info",
  title,
  action,
  closable = false,
  open,
  defaultOpen = true,
  onOpenChange,
  className,
  children,
  ...props
}: AlertProps) {
  const [ownOpen, setOwnOpen] = useState(defaultOpen);
  const { ref, present } = useFold(open ?? ownOpen);
  if (!present) return null;

  const { name, look, icon, shape, mark } = kinds[type];
  return (
    <div
      ref={ref}
      data-slot="alert"
      data-type={type}
      // Read out when it appears later. Alerts that are there from the start are read in their place.
      role={type === "error" ? "alert" : "status"}
      className={cn(
        // Gray buttons and text get a little of the color behind them.
        "@container w-full rounded-lg p-4 text-sm text-foreground [--accent:color-mix(in_oklab,var(--foreground)_8%,transparent)] [--muted-foreground:color-mix(in_oklab,var(--foreground)_80%,transparent)] [--secondary:color-mix(in_oklab,var(--foreground)_10%,transparent)]",
        look,
        className,
      )}
      {...props}
    >
      <div className="flex items-start gap-3">
        <svg
          viewBox="0 0 24 24"
          className={cn("size-5 shrink-0", icon)}
          fill="none"
          stroke="currentColor"
          strokeWidth="1.75"
          strokeLinecap="round"
          strokeLinejoin="round"
          role="img"
          aria-label={name}
        >
          {shape}
          <path d={mark} strokeWidth="2" className={type === "info" ? undefined : "stroke-background"} />
        </svg>
        <div className="flex min-w-0 flex-1 flex-col gap-x-6 gap-y-3 @lg:flex-row @lg:items-center">
          <div className="min-w-0 flex-1 leading-5 wrap-anywhere">
            <p className="font-semibold text-pretty">{title}</p>
            {children && <div className="mt-1 text-pretty text-muted-foreground">{children}</div>}
          </div>
          {action && <div className="flex flex-wrap items-center gap-2 @lg:-my-1.5">{action}</div>}
        </div>
        {closable && (
          <Button
            variant="ghost"
            size="icon"
            aria-label="Close"
            className={cn("-my-1.5 -mr-1.5 size-8 text-muted-foreground", action && "@lg:self-center")}
            onClick={() => {
              setOwnOpen(false);
              onOpenChange?.(false);
            }}
          >
            <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              <path d="M18 6 6 18M6 6l12 12" />
            </svg>
          </Button>
        )}
      </div>
    </div>
  );
}
