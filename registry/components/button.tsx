"use client";

import { Button as BaseButton } from "@base-ui/react/button";
import type { VariantProps } from "class-variance-authority";
import { buttonVariants } from "@/components/presets/button-variants";
import { cn } from "@/lib/utils";

export interface ButtonProps extends Omit<BaseButton.Props, "className">, VariantProps<typeof buttonVariants> {
  className?: string;
  /** Shows a spinner and blocks clicks. The button keeps its width and keyboard focus. */
  loading?: boolean;
}

export function Button({
  className,
  variant,
  size,
  loading = false,
  disabled,
  focusableWhenDisabled,
  children,
  ...props
}: ButtonProps) {
  return (
    <BaseButton
      data-slot="button"
      className={cn(buttonVariants({ variant, size }), className)}
      disabled={disabled || loading}
      focusableWhenDisabled={focusableWhenDisabled || loading}
      aria-busy={loading || undefined}
      {...props}
    >
      <span className={cn("inline-flex items-center gap-[inherit]", loading && "opacity-0")}>{children}</span>
      {loading && (
        <>
          <span className="sr-only">Loading</span>
          <svg
            className="absolute size-4 animate-spin motion-reduce:animate-pulse"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="2.5"
            strokeLinecap="round"
            aria-hidden="true"
          >
            <path d="M21 12a9 9 0 1 1-6.2-8.6" />
          </svg>
        </>
      )}
    </BaseButton>
  );
}
