import { cva } from "class-variance-authority";

// In its own file so server components can call it. button.tsx is a client component.
export const buttonVariants = cva(
  [
    "relative inline-flex shrink-0 cursor-pointer items-center justify-center gap-2 rounded-(--radius-button) text-sm font-medium whitespace-nowrap select-none",
    "outline-ring transition-[color,background-color,border-color,opacity,scale] focus-visible:outline-2 focus-visible:outline-offset-2",
    "active:not-data-disabled:scale-[0.98] motion-reduce:transition-none motion-reduce:active:not-data-disabled:scale-100",
    "data-disabled:cursor-not-allowed data-disabled:not-aria-busy:opacity-50",
    "[&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
  ],
  {
    variants: {
      variant: {
        default: "bg-primary text-primary-foreground hover:not-data-disabled:bg-primary/85",
        secondary: "bg-secondary text-secondary-foreground hover:not-data-disabled:bg-[color-mix(in_oklab,var(--secondary)_88%,var(--foreground))]",
        outline: "border border-input bg-background hover:not-data-disabled:bg-accent hover:not-data-disabled:text-accent-foreground",
        ghost: "hover:not-data-disabled:bg-accent hover:not-data-disabled:text-accent-foreground",
        destructive: "bg-red-soft text-red-ink hover:not-data-disabled:bg-[color-mix(in_oklab,var(--red-soft)_88%,var(--red-ink))]",
        link: "underline decoration-foreground/30 underline-offset-4 hover:not-data-disabled:decoration-current",
      },
      // Larger where people use a finger. The height is one class, so a class of your own such as "h-auto" takes its place everywhere.
      size: {
        sm: "h-(--control) px-2.5 text-xs [--control:1.75rem] pointer-coarse:[--control:2rem]",
        default: "h-(--control) px-3 [--control:2rem] pointer-coarse:[--control:2.25rem]",
        lg: "h-(--control) px-4 [--control:2.5rem] pointer-coarse:[--control:2.75rem]",
        icon: "size-(--control) [--control:2rem] pointer-coarse:[--control:2.25rem]",
      },
    },
    defaultVariants: { variant: "default", size: "default" },
  },
);
