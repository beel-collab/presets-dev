import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

const icons = {
  first: "M3 12h5l1.5 3h5L16 12h5M5.5 5h13L21 12v5a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-5Z",
  "no-results": "M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14ZM20 20l-4-4",
  "no-access": "M7 11h10a2 2 0 0 1 2 2v5a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2v-5a2 2 0 0 1 2-2ZM8 11V8a4 4 0 0 1 8 0v3",
  error: "M12 8.5V13M12 16.5v.01M10.3 4.5 3 17a2 2 0 0 0 1.7 3h14.6a2 2 0 0 0 1.7-3L13.7 4.5a2 2 0 0 0-3.4 0Z",
  done: "m5 12.5 4.5 4.5L19 7.5",
};

export type EmptyStateKind = keyof typeof icons;

/** One of the five icons, to use somewhere else. */
export function EmptyStateIcon({ kind = "first", className, ...props }: Omit<ComponentProps<"span">, "children"> & { kind?: EmptyStateKind }) {
  return (
    <span
      data-slot="empty-state-icon"
      aria-hidden="true"
      className={cn("grid size-10 place-items-center rounded-lg border bg-card text-muted-foreground [&_svg]:size-5", kind === "error" && "text-destructive", className)}
      {...props}
    >
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
        <path d={icons[kind]} />
      </svg>
    </span>
  );
}

export interface EmptyStateProps extends Omit<ComponentProps<"div">, "title" | "children"> {
  kind?: EmptyStateKind;
  /** What is going on, in a few words. */
  title: ReactNode;
  /** What people can do about it. */
  description?: ReactNode;
  /** One button, or a button and a link. */
  action?: ReactNode;
  /** Your own icon, logo or picture. Use null for none. */
  art?: ReactNode;
  /** The heading level that fits the page around it. */
  as?: "h1" | "h2" | "h3" | "h4" | "p";
}

export function EmptyState({ kind = "first", title, description, action, art, as: Title = "h3", className, ...props }: EmptyStateProps) {
  return (
    <div data-slot="empty-state" data-kind={kind} className={cn("flex w-full flex-col items-center px-5 py-12 text-center", className)} {...props}>
      {art === undefined ? <EmptyStateIcon kind={kind} className="mb-4" /> : art && <div className="mb-4 max-w-full">{art}</div>}
      {/* These two appear after something people did, so they are read out. */}
      <div role={kind === "no-results" || kind === "error" ? "status" : undefined}>
        <Title className="font-semibold text-balance wrap-anywhere">{title}</Title>
        {description && <div className="mx-auto mt-1.5 max-w-sm text-sm text-pretty text-muted-foreground">{description}</div>}
      </div>
      {action && <div className="mt-5 flex flex-wrap items-center justify-center gap-2">{action}</div>}
    </div>
  );
}
