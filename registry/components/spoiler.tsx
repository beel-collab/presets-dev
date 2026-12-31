"use client";

import { Children, type KeyboardEvent, type ReactNode, useRef, useState } from "react";
import { flushSync } from "react-dom";
import { cn } from "@/lib/utils";

export interface SpoilerProps {
  /** What a press does, such as "Show the ending". It names the cover, so do not give the secret away here. */
  label: string;
  /** What is hidden: words in a sentence, or with `block` a picture or a paragraph. */
  children: ReactNode;
  /** Covers a whole box, with the label on it. Without it, it covers words in a line. */
  block?: boolean;
  /** Set it to show and hide from outside, such as with one button for several. */
  open?: boolean;
  defaultOpen?: boolean;
  onOpenChange?: (open: boolean) => void;
  className?: string;
}

/** A tile full of fine dots, one somewhere in each small square, so there are no holes and no lumps. Always the same, so the server and the browser agree. */
function tile(width: number, height: number, size: number, seed: number) {
  const columns = Math.round(width / 4);
  const rows = Math.round(height / 4);
  let next = seed;
  const chance = () => (next = (next * 48271) % 2147483647) / 2147483647;
  const path = Array.from({ length: columns * rows }, (_, index) => {
    const x = ((index % columns) + chance()) * (width / columns);
    const y = (Math.floor(index / columns) + chance()) * (height / rows);
    return `M${x.toFixed(1)} ${y.toFixed(1)}h0`;
  }).join("");
  return `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='${width}' height='${height}'%3E%3Cpath d='${path}' stroke='%23000' stroke-width='${size}' stroke-linecap='round'/%3E%3C/svg%3E")`;
}
// Three tiles of different sizes that drift in different directions. Together nobody sees that they repeat.
const tiles = [tile(47, 31, 0.8, 90210), tile(53, 37, 1, 41117), tile(43, 41, 1.3, 73331)];

const css = `
@property --spoiler-clear { syntax: "<number>"; inherits: false; initial-value: 0; }
@property --spoiler-hole { syntax: "<percentage>"; inherits: false; initial-value: 0%; }
@keyframes spoiler-drift { to { mask-position: 47px -31px, -53px -37px, 43px 41px, 0 0; } }
@keyframes spoiler-drift-1 { to { translate: 47px -31px; } }
@keyframes spoiler-drift-2 { to { translate: -53px -37px; } }
@keyframes spoiler-drift-3 { to { translate: 43px 41px; } }

/* Words: the dots are cut out of the text color. While they clear, the words fade in and the color behind them fades out. */
[data-spoiler-words] {
  background: color-mix(in srgb, currentColor calc((1 - var(--spoiler-clear)) * 100%), transparent);
  mask: ${tiles.join(", ")}, linear-gradient(rgb(0 0 0 / var(--spoiler-clear)) 0 0);
  animation: spoiler-drift 9s linear infinite;
}
[data-spoiler-words][data-open] { --spoiler-clear: 1; animation-play-state: paused; transition: --spoiler-clear 300ms ease-out; }

/* A box: the cover melts away from the point people press. Safari drops a gradient that starts below 0%. */
[data-spoiler-cover] { mask: radial-gradient(farthest-corner circle at var(--x, 50%) var(--y, 50%), transparent max(0%, var(--spoiler-hole) - 30%), #000 var(--spoiler-hole)); }
[data-spoiler-cover][data-open] { --spoiler-hole: 130%; visibility: hidden; transition: --spoiler-hole 300ms cubic-bezier(0.3, 0, 0.6, 1), visibility 0s 300ms; }
[data-spoiler-dots] { position: absolute; inset: -42px -54px; background: currentColor; }
${tiles.map((image, index) => `[data-spoiler-dots="${index + 1}"] { mask: ${image}; animation: spoiler-drift-${index + 1} ${[10, 8, 12][index]}s linear infinite; }`).join("\n")}

@media (prefers-reduced-motion: reduce) {
  [data-spoiler-words], [data-spoiler-dots] { animation: none; }
  [data-spoiler-words][data-open], [data-spoiler-cover][data-open] { transition: none; }
}
`;

function Eye({ className }: { className: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d="M2.5 12S6 5.5 12 5.5 21.5 12 21.5 12 18 18.5 12 18.5 2.5 12 2.5 12Z" />
      <circle cx="12" cy="12" r="3" />
    </svg>
  );
}

/** Every word gets its own cover. Safari shows nothing at all when one cover goes on in the next line, also after it is open. */
const pieces = (children: ReactNode) => Children.toArray(children).flatMap((child) => (typeof child === "string" ? (child.match(/[^\s-]+-*\s*|[\s-]+/g) ?? []) : [child]));

/** Hides something until people press it. */
export function Spoiler({ label, children, block = false, open: controlled, defaultOpen = false, onOpenChange, className }: SpoilerProps) {
  const [inner, setInner] = useState(defaultOpen);
  const open = controlled ?? inner;
  const content = useRef<HTMLElement>(null);

  function show() {
    flushSync(() => {
      setInner(true);
      onOpenChange?.(true);
    });
    // The cover had the focus and is gone now. From here a screen reader reads what was under it.
    if (content.current?.hasAttribute("data-open")) content.current.focus({ preventScroll: true });
  }

  // Invisible, and not only covered: it cannot be selected, copied, found in the page or read out.
  const shared = { tabIndex: open ? -1 : undefined, "data-open": open || undefined, "aria-hidden": !open || undefined };
  const ring = "outline-ring focus-visible:outline-2 focus-visible:outline-offset-2";

  const style = (
    <style href="spoiler" precedence="default">
      {css}
    </style>
  );

  if (block) {
    return (
      <div data-slot="spoiler" className={cn("relative isolate overflow-hidden rounded-xl", className)}>
        {style}
        <div ref={(element) => void (content.current = element)} {...shared} className={cn("rounded-[inherit]", ring, "focus-visible:-outline-offset-2", !open && "invisible")}>
          {children}
        </div>
        <button
          type="button"
          aria-label={label}
          disabled={open}
          aria-hidden={open || undefined}
          data-spoiler-cover=""
          data-open={open || undefined}
          onClick={(event) => {
            // The keyboard has no point, so it melts from the middle.
            const box = event.currentTarget.getBoundingClientRect();
            const place = event.detail ? [event.clientX - box.left, event.clientY - box.top] : [box.width / 2, box.height / 2];
            event.currentTarget.style.setProperty("--x", `${place[0]}px`);
            event.currentTarget.style.setProperty("--y", `${place[1]}px`);
            show();
          }}
          className="group/cover absolute inset-0 grid cursor-pointer place-items-center overflow-hidden rounded-[inherit] bg-muted p-3 outline-ring select-none focus-visible:outline-2 focus-visible:-outline-offset-2"
        >
          <span aria-hidden="true" className="absolute inset-0 text-foreground/55 transition-colors duration-200 group-hover/cover:text-foreground/80 motion-reduce:transition-none">
            <span data-spoiler-dots="1" />
            <span data-spoiler-dots="2" />
            <span data-spoiler-dots="3" />
          </span>
          <span className="relative flex max-w-full items-center gap-2 rounded-full bg-card px-4 py-2 text-sm font-medium text-card-foreground shadow-(--shadow-box) transition-[scale] duration-200 group-active/cover:scale-[0.97] motion-reduce:transition-none">
            <Eye className="size-4 shrink-0" />
            <span className="truncate">{label}</span>
          </span>
        </button>
      </div>
    );
  }

  return (
    // A real button cannot go on in the next line.
    <span
      data-slot="spoiler"
      {...(!open && {
        role: "button",
        tabIndex: 0,
        "aria-label": label,
        title: label,
        onClick: show,
        onKeyDown: (event: KeyboardEvent) => {
          if (event.key !== "Enter" && event.key !== " ") return;
          event.preventDefault();
          show();
        },
      })}
      className={cn("rounded-sm", !open && "cursor-pointer outline-ring select-none focus-visible:outline-2 focus-visible:outline-offset-1", className)}
    >
      {style}
      <span ref={content} {...shared} className={open ? cn("rounded-xs", ring) : undefined}>
        {pieces(children).map((piece, index) => (
          // Another place in the drift for each word, so no two covers look the same.
          <span key={index} data-spoiler-words="" data-open={open || undefined} style={{ animationDelay: `${-(label.length + index * 2) % 9}s` }} className={cn("py-0.5", typeof piece !== "string" && "inline-block max-w-full")}>
            <span className={open ? undefined : "invisible"}>{piece}</span>
          </span>
        ))}
      </span>
    </span>
  );
}
