"use client";

import { flushSync } from "react-dom";
import { Button, type ButtonProps } from "@/components/presets/button";
import { cn } from "@/lib/utils";

export interface ThemeButtonProps extends Omit<ButtonProps, "value" | "children"> {
  /** The theme that is on now. Leave it undefined until you know it. */
  value: "light" | "dark" | undefined;
  /** Change and save the theme here, right away. */
  onValueChange: (theme: "light" | "dark") => void;
  /** Set it to false to show the words too. */
  iconOnly?: boolean;
  /** What a press does, for each theme it can lead to. */
  labels?: { light: string; dark: string };
}

interface Sweep {
  /** How the new page is cut at the start and at the end. */
  clipPath: [string, string];
  duration: number;
}

const icons = {
  light: "M12 8a4 4 0 1 0 0 8 4 4 0 0 0 0-8M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4",
  dark: "M20.5 14.5A8.5 8.5 0 0 1 9.5 3.5a8.5 8.5 0 1 0 11 11Z",
};

// Links and buttons would fade behind the rest. Parts with a name of their own would float over the sweep.
const calm = `
*, ::before, ::after { transition: none !important; view-transition-name: none !important; }
:root { view-transition-name: root !important; }
::view-transition-old(root), ::view-transition-new(root) { animation: none; mix-blend-mode: normal; }
`;

let running: ViewTransition | undefined;

/** Changes the page in one step, and shows the new page over a picture of the old one. */
function sweepTo(change: () => void, { clipPath, duration }: Sweep) {
  running?.skipTransition();
  const style = document.createElement("style");
  style.textContent = calm;
  document.head.append(style);
  if (!document.startViewTransition || matchMedia("(prefers-reduced-motion: reduce)").matches) {
    change();
    requestAnimationFrame(() => requestAnimationFrame(() => style.remove()));
    return;
  }
  const transition = document.startViewTransition(() => flushSync(change));
  running = transition;
  transition.ready.then(
    () => document.documentElement.animate({ clipPath }, { duration, easing: "cubic-bezier(0.6, 0, 0.2, 1)", fill: "both", pseudoElement: "::view-transition-new(root)" }),
    // A second press, or a hidden tab, ends it early. The theme has changed all the same.
    () => {},
  );
  const end = () => {
    style.remove();
    if (running === transition) running = undefined;
  };
  transition.finished.then(end, end);
}

export function ThemeButton({
  value,
  onValueChange,
  iconOnly = true,
  labels = { light: "Switch to light", dark: "Switch to dark" },
  sweep,
  className,
  onClick,
  ...props
}: ThemeButtonProps & { sweep: Sweep }) {
  const next = value === "dark" ? "light" : "dark";
  return (
    <Button
      variant={iconOnly ? "ghost" : "secondary"}
      size={iconOnly ? "icon" : "default"}
      aria-label={iconOnly ? labels[next] : undefined}
      // The server does not know the theme. The button keeps its place, and its picture comes with the answer.
      className={cn(iconOnly && "rounded-full", !value && "*:opacity-0", className)}
      onClick={(event) => {
        onClick?.(event);
        if (value && !event.defaultPrevented) sweepTo(() => onValueChange(next), sweep);
      }}
      {...props}
    >
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d={icons[next]} />
      </svg>
      {!iconOnly && labels[next]}
    </Button>
  );
}
