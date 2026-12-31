import type { ComponentProps, ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface ListProps extends ComponentProps<"ul"> {
  /** What the rows are, such as "Payment methods". Screen readers say it. */
  label: string;
}

/** Rows in one box. */
export function List({ label, className, ...props }: ListProps) {
  return <ul data-slot="list" aria-label={label} className={cn("w-full divide-y overflow-hidden rounded-xl border border-transparent bg-card shadow-(--shadow-box) text-sm text-card-foreground", className)} {...props} />;
}

export interface ListItemProps extends Omit<ComponentProps<"li">, "title" | "onClick" | "children"> {
  title: ReactNode;
  /** A line of text under the title. */
  description?: ReactNode;
  /** In front, such as an icon or an avatar. */
  start?: ReactNode;
  /** At the end, such as a date, a badge, a switch or a button. Next to a short text, a row that can be pressed keeps its arrow. */
  end?: ReactNode;
  /** The whole row becomes a link. */
  href?: string;
  /** The whole row becomes a button. */
  onClick?: () => void;
  /** Marks the row that is open now. */
  current?: boolean;
  disabled?: boolean;
}

/** One row. Buttons at the end still work when the whole row is a link. */
export function ListItem({ title, description, start, end, href, onClick, current = false, disabled = false, className, ...props }: ListItemProps) {
  const isPressable = Boolean(href || onClick) && !disabled;
  // The link is only the title, and its press area covers the row. So a button at the end is never inside a link.
  const press = "line-clamp-2 w-full text-start wrap-anywhere outline-none after:absolute after:inset-0 after:outline-ring group-first/row:after:rounded-t-[calc(var(--radius)*1.4-1px)] group-last/row:after:rounded-b-[calc(var(--radius)*1.4-1px)] focus-visible:after:outline-2 focus-visible:after:-outline-offset-2";

  return (
    <li
      data-slot="list-item"
      className={cn(
        "group/row relative flex min-h-14 items-center gap-3 px-4 py-3 transition-colors",
        isPressable && "hover:bg-accent",
        current && "bg-secondary hover:bg-secondary",
        className,
      )}
      {...props}
    >
      {start && <span className={cn("flex shrink-0", disabled && "opacity-50")}>{start}</span>}
      <div className="min-w-0 flex-1 leading-5">
        <div className={cn("font-medium", disabled && "text-muted-foreground")}>
          {href && !disabled ? (
            <a href={href} aria-current={current || undefined} className={press}>
              {title}
            </a>
          ) : onClick ? (
            <button type="button" onClick={onClick} disabled={disabled} aria-current={current || undefined} className={cn(press, "not-disabled:cursor-pointer")}>
              {title}
            </button>
          ) : (
            <p className="line-clamp-2 wrap-anywhere">{title}</p>
          )}
        </div>
        {description && <p className="line-clamp-2 wrap-anywhere text-muted-foreground">{description}</p>}
      </div>
      {end && <div className="flex shrink-0 items-center gap-2 text-muted-foreground [&_:is(a,button,input,label,[role=switch])]:relative [&_:is(a,button,input,label,[role=switch])]:z-1">{end}</div>}
      {isPressable && typeof end !== "object" && (
        <svg viewBox="0 0 24 24" className="size-4 shrink-0 text-muted-foreground rtl:-scale-x-100" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="m9 6 6 6-6 6" />
        </svg>
      )}
    </li>
  );
}
