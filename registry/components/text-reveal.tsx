"use client";

import { type ComponentProps, type CSSProperties, Fragment, type ReactNode, useEffect, useImperativeHandle, useRef, useState } from "react";
import { cn } from "@/lib/utils";

interface ByWord {
  /** One word after the other, or line by line from the top. */
  by?: "word";
  /** How a word comes in: it rises, gets sharp, or is uncovered from its first letter to its last. */
  effect?: "rise" | "blur" | "wipe";
  children: string;
}

interface ByLine {
  by: "line";
  effect?: undefined;
  children: ReactNode;
}

export type TextRevealProps = Omit<ComponentProps<"span">, "children"> &
  (ByWord | ByLine) & {
    /** Seconds to wait before it starts. */
    delay?: number;
  };

const css = `
@property --text-reveal { syntax: "<percentage>"; inherits: false; initial-value: 0%; }
@keyframes reveal-word { from { opacity: 0; translate: 0 0.4em; } }
@keyframes reveal-line { from { --text-reveal: 0%; translate: 0 0.5em; } to { --text-reveal: 100%; } }
.reveal-word { display: inline-block; animation: reveal-word 600ms cubic-bezier(0.16, 1, 0.3, 1) var(--wait) backwards; }
@keyframes reveal-blur { from { opacity: 0; filter: blur(0.35em); scale: 1.06; } }
@keyframes reveal-wipe { from { --text-reveal: 0%; } to { --text-reveal: 100%; } }
.reveal-word[data-effect=blur] { animation: reveal-blur 800ms cubic-bezier(0.16, 1, 0.3, 1) var(--wait) backwards; }
.reveal-word[data-effect=wipe] {
  --edge: calc(var(--text-reveal) * 1.5);
  mask: linear-gradient(to right, #000 calc(var(--edge) - 50%), transparent var(--edge)) no-clip;
  animation: reveal-wipe var(--long) linear var(--wait) both;
}
.reveal-word[data-effect=wipe]:dir(rtl) { mask-image: linear-gradient(to left, #000 calc(var(--edge) - 50%), transparent var(--edge)); }
.reveal-line {
  --edge: calc(var(--text-reveal) * 1.4);
  mask: linear-gradient(#000 calc(var(--edge) - 40%), transparent var(--edge)) no-clip;
  animation: reveal-line 1000ms cubic-bezier(0.3, 0.6, 0.3, 1) var(--wait) both;
}
@media (prefers-reduced-motion: reduce) { .reveal-word, .reveal-line { animation: none; mask: none; } }
@media print { .reveal-word, .reveal-line { animation: none; mask: none; } }
`;

export function TextReveal({ by = "word", effect = "rise", delay = 0, className, style, children, ref, ...props }: TextRevealProps) {
  const root = useRef<HTMLSpanElement>(null);
  useImperativeHandle(ref, () => root.current!, []);
  // The page comes with the words on it, and CSS alone brings them in. So nothing stays hidden without scripts.
  // Only words further down are put on hold, by the script that also shows them later.
  const [phase, setPhase] = useState<"play" | "hold" | "done">("play");

  useEffect(() => {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let first = true;
    const observer = new IntersectionObserver(
      ([{ isIntersecting, boundingClientRect: box }]) => {
        if (first && box.top >= innerHeight) setPhase("hold");
        else if (first || isIntersecting || box.bottom < 0) {
          observer.disconnect();
          // On screen from the start: it already plays. Scrolled past: no need to play.
          if (!first) setPhase(isIntersecting ? "play" : "done");
        }
        first = false;
      },
      { rootMargin: "0px 0px -8% 0px" },
    );
    observer.observe(root.current!);
    return () => observer.disconnect();
  }, []);

  const words = by === "word" && typeof children === "string" ? children.split(/\s+/).filter(Boolean) : undefined;
  // Long texts do not take longer than about a second and a half.
  const gap = Math.min(0.055, 0.9 / (words?.length ?? 1));
  // The wipe goes on at one speed: a long word takes longer, and the next one starts just before it is done.
  const letters = words?.reduce((sum, word) => sum + word.length + 1, 0) ?? 1;
  const speed = Math.min(0.028, 1.2 / letters);
  const starts = words?.map((_, index) => (effect === "wipe" ? words.slice(0, index).reduce((sum, word) => sum + word.length + 1, 0) * speed : index * gap));
  const wait = (seconds: number) => ({ "--wait": `${seconds}s` }) as CSSProperties;

  return (
    <span
      ref={root}
      data-slot="text-reveal"
      data-phase={phase}
      onAnimationEnd={(event) => {
        // After the last word, it becomes plain text again.
        if (!words || event.target === event.currentTarget.lastElementChild) setPhase("done");
      }}
      className={cn(by === "line" && "block", !words && phase === "play" && "reveal-line", phase === "hold" && "opacity-0 print:opacity-100", className)}
      style={{ ...wait(delay), ...style }}
      {...props}
    >
      <style href="text-reveal" precedence="default">
        {css}
      </style>
      {words && phase === "play"
        ? words.map((word, index) => (
            <Fragment key={index}>
              {index > 0 && " "}
              <span className="reveal-word" data-effect={effect} style={{ ...wait(delay + starts![index]), "--long": `${(word.length + 5) * speed}s` } as CSSProperties}>
                {word}
              </span>
            </Fragment>
          ))
        : children}
    </span>
  );
}
