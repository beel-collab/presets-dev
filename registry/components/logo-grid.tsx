"use client";

import type { ComponentProps, CSSProperties, PointerEvent, ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface GridLogo {
  name: string;
  /** The drawn logo: an <img> with the name as alt text, or an svg with role img and an aria-label. Without it the name shows as text. */
  logo?: ReactNode;
  /** The story of this customer. */
  href?: string;
}

export interface LogoGridProps extends Omit<ComponentProps<"ul">, "children"> {
  /** Real customers who agreed to be shown, or the tools your app works with. */
  logos: GridLogo[];
  /** How many stand in a row when there is room. A last row that is not full spreads over the whole width. */
  columns?: 2 | 3 | 4 | 5;
  /** Shows under a logo with a link. */
  linkLabel?: string;
}

const cell = "flex h-28 w-full items-center justify-center px-4 text-xl font-bold tracking-tight @2xl:h-36 [&_img]:max-h-full [&_img]:max-w-full [&_svg]:max-h-full [&_svg]:max-w-full";

/** The lines around the logos light up near the pointer. */
export function LogoGrid({ logos, columns = logos.length % 4 === 0 ? 4 : 3, linkLabel = "Read the story", className, style, onPointerMove, ...props }: LogoGridProps) {
  function light(event: PointerEvent<HTMLUListElement>) {
    onPointerMove?.(event);
    const { left, top } = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty("--x", `${event.clientX - left}px`);
    event.currentTarget.style.setProperty("--y", `${event.clientY - top}px`);
  }

  return (
    <div className="@container w-full">
      <ul
        data-slot="logo-grid"
        style={{ "--columns": columns, ...style } as CSSProperties}
        onPointerMove={light}
        className={cn(
          // The cells cover this box, and one pixel of it stays free between them. Those pixels are the lines.
          "relative isolate flex flex-wrap gap-px overflow-clip rounded-2xl border bg-border",
          "before:absolute before:inset-0 before:-z-1 before:bg-[radial-gradient(circle_16rem_at_var(--x,50%)_var(--y,50%),var(--primary),transparent)] before:opacity-0 before:transition-opacity before:duration-300 [@media(hover:hover)]:hover:before:opacity-100",
          className,
        )}
        {...props}
      >
        {logos.map(({ name, logo = name, href }) => (
          <li
            key={name}
            className="min-w-0 grow basis-[calc(50%-1px)] bg-card @lg:basis-[calc(33%-1px)] @3xl:basis-[calc(100%/var(--columns)-1px)]"
          >
            {href ? (
              <a href={href} className={cn(cell, "group/logo relative outline-ring transition-colors hover:bg-accent/60 focus-visible:outline-2 focus-visible:-outline-offset-4")}>
                <span className="flex max-w-full -translate-y-3">
                  {logo}
                </span>{" "}
                <span className="absolute inset-x-2 bottom-5 flex items-center justify-center gap-1 text-xs font-medium tracking-normal text-muted-foreground transition-colors duration-200 group-hover/logo:text-foreground group-focus-visible/logo:text-foreground @2xl:bottom-8 motion-reduce:transition-none">
                  {linkLabel}
                  <svg viewBox="0 0 24 24" className="size-3.5 shrink-0 transition-transform duration-200 ease-out group-hover/logo:translate-x-0.5 motion-reduce:transition-none rtl:-scale-x-100" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <path d="M5 12h14M13 6l6 6-6 6" />
                  </svg>
                </span>
              </a>
            ) : (
              <span className={cell}>{logo}</span>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
