import { cva, type VariantProps } from "class-variance-authority";
import type { ComponentProps } from "react";
import { cn } from "@/lib/utils";

export const badgeVariants = cva(
  "inline-flex max-w-full shrink-0 items-center gap-1 rounded-sm border border-transparent font-medium whitespace-nowrap [&_svg]:shrink-0",
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground",
        secondary: "bg-secondary text-secondary-foreground",
        outline: "border-input text-foreground",
        destructive: "bg-red-soft text-red-ink",
        blue: "bg-blue-soft text-blue-ink",
        green: "bg-green-soft text-green-ink",
        yellow: "bg-yellow-soft text-yellow-ink",
        orange: "bg-orange-soft text-orange-ink",
        pink: "bg-pink-soft text-pink-ink",
        purple: "bg-purple-soft text-purple-ink",
        teal: "bg-teal-soft text-teal-ink",
      },
      size: {
        default: "px-1.5 py-px text-xs [&_svg]:size-3",
        lg: "gap-1.5 px-2 py-px text-sm [&_svg]:size-3.5",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
);

const signs = {
  check: "M20 6 9 17l-5-5",
  clock: "M12 7v5l3 2M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0",
  alert: "M12 9.5v4M12 17h.01M10.4 4 2.6 17.5a1.9 1.9 0 0 0 1.6 2.8h15.6a1.9 1.9 0 0 0 1.6-2.8L13.6 4a1.9 1.9 0 0 0-3.2 0",
  cross: "M18 6 6 18M6 6l12 12",
  pencil: "M15.5 5.5l3 3M4 20l1-4.5L16.5 4a2.1 2.1 0 0 1 3 3L8.5 19z",
  dot: "M12 12h.01",
};

export interface BadgeProps extends ComponentProps<"span">, VariantProps<typeof badgeVariants> {
  /** A small sign before the words, so a status can be told apart without its color. For another icon, put an svg before the words. */
  sign?: keyof typeof signs;
}

export function Badge({ className, variant, size, sign, children, ...props }: BadgeProps) {
  return (
    <span data-slot="badge" className={cn(badgeVariants({ variant, size }), className)} {...props}>
      {sign && (
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={sign === "dot" ? 13 : 2.5} strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d={signs[sign]} />
        </svg>
      )}
      {typeof children === "string" ? <span className="truncate">{children}</span> : children}
    </span>
  );
}
