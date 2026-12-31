"use client";

import type { ComponentProps, CSSProperties, ReactNode } from "react";
import { cn } from "@/lib/utils";

export interface TabBarItem {
  value: string;
  /** One short word. */
  label: string;
  /** An inline SVG. */
  icon: ReactNode;
  /** Makes it a link. Without it, it is a button. */
  href?: string;
  /** How many things wait there. 0 shows nothing. */
  count?: number;
}

export interface TabBarProps extends Omit<ComponentProps<"nav">, "children" | "onChange"> {
  /** Three to five places. */
  items: TabBarItem[];
  /** The value of the open place. */
  value: string;
  onValueChange?: (value: string) => void;
}

/** How much wider the open place is than the others. */
const wide = 2.2;

/** The places of an app at the lower edge of a phone. The open one shows its word. */
export function TabBar({ items, value, onValueChange, className, ...props }: TabBarProps) {
  const open = items.findIndex((item) => item.value === value);
  const move = "duration-350 ease-[cubic-bezier(0.22,1,0.36,1)] motion-reduce:transition-none";

  return (
    <nav data-slot="tab-bar" aria-label="Main" className={cn("w-full max-w-sm rounded-full border border-transparent bg-popover shadow-(--shadow-popup) p-1.5 text-popover-foreground", className)} {...props}>
      <div className="relative">
        {/* It moves by its own width, so its place is right without measuring, also on the server. */}
        <span
          aria-hidden="true"
          style={{ "--x": `${(Math.max(open, 0) * 100) / wide}%`, width: `${(100 * wide) / (items.length - 1 + wide)}%` } as CSSProperties}
          className={cn("absolute inset-y-0 start-0 rounded-full bg-primary transition-[transform,opacity] [transform:translateX(var(--x))] rtl:[transform:translateX(calc(var(--x)*-1))]", move, open < 0 && "opacity-0")}
        />
        <ul className="flex h-12">
        {items.map(({ value: itemValue, label, icon, href, count = 0 }, index) => {
          const isOpen = index === open;
          const shared = {
            "aria-current": isOpen ? ("page" as const) : undefined,
            onClick: () => onValueChange?.(itemValue),
            className: cn(
              "flex size-full cursor-pointer items-center justify-center rounded-full text-sm font-semibold outline-ring transition-colors select-none focus-visible:outline-2 focus-visible:outline-offset-2 [&_svg]:size-5.5 [&_svg]:shrink-0",
              isOpen ? "text-primary-foreground" : "text-muted-foreground hover:text-foreground",
            ),
          };
          const content = (
            <>
              <span className="relative">
                {icon}
                {count > 0 && (
                  <span
                    aria-hidden="true"
                    className={cn(
                      "absolute -end-2.5 -top-2 min-w-4.5 rounded-full bg-primary px-1 text-center text-xs leading-4.5 font-semibold text-primary-foreground tabular-nums ring-2 transition-[scale] motion-reduce:transition-none starting:scale-0",
                      isOpen ? "ring-primary" : "ring-popover",
                    )}
                  >
                    {count > 99 ? "99+" : count}
                  </span>
                )}
              </span>
              <span className={cn("grid min-w-0 transition-[grid-template-columns,opacity,margin]", move, isOpen ? "ms-2 grid-cols-[1fr]" : "grid-cols-[0fr] opacity-0")}>
                <span className="overflow-hidden whitespace-nowrap">{label}</span>
              </span>
              {count > 0 && <span className="sr-only">, {count} new</span>}
            </>
          );
          return (
            <li key={itemValue} style={{ flexGrow: isOpen ? wide : 1 }} className={cn("relative min-w-0 basis-0 transition-[flex-grow]", move)}>
              {href ? (
                <a href={href} {...shared}>
                  {content}
                </a>
              ) : (
                <button type="button" {...shared}>
                  {content}
                </button>
              )}
            </li>
          );
        })}
        </ul>
      </div>
    </nav>
  );
}
