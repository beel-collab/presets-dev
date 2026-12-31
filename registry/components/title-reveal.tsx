"use client";

import { type ComponentProps, type CSSProperties, Fragment, useEffect, useImperativeHandle, useRef, useState } from "react";
import { cn } from "@/lib/utils";

export interface TitleRevealProps extends Omit<ComponentProps<"h2">, "children"> {
  /** The title, as one text. */
  children: string;
  /** Which heading it is. It says nothing about the size. */
  as?: "h1" | "h2" | "h3" | "p";
  /** Words or letters rise one after the other, lines rise as a whole, a wipe fills a pale title with ink, and a blur gets sharp word by word. */
  by?: "words" | "letters" | "lines" | "wipe" | "blur";
}

const css = `
@keyframes title-reveal-safety { from { opacity: 0 } }
@keyframes title-reveal-rise { from { translate: 0 105% } }
@keyframes title-reveal-letter { from { translate: 0 110%; rotate: 14deg } }
@keyframes title-reveal-blur { from { opacity: 0; filter: blur(.28em); translate: 0 .12em } }
@keyframes title-reveal-wipe { from { background-position: 100% 0 } to { background-position: 0 0 } }
.title-reveal[data-phase=wait] { animation: title-reveal-safety 200ms 2s backwards; }
.title-reveal[data-phase=hold] { opacity: 0; }
.title-reveal-word { display: inline-block; overflow: clip; padding-block: .12em .2em; margin-block: -.12em -.2em; }
.title-reveal-word > span { display: inline-block; }
[data-phase=play] > .title-reveal-word > span { animation: title-reveal-rise var(--time) cubic-bezier(.16, 1, .3, 1) var(--wait) backwards; }
.title-reveal-word i { display: inline-block; font-style: inherit; transform-origin: 0 100%; }
[data-phase=play] > .title-reveal-word i { animation: title-reveal-letter var(--time) cubic-bezier(.16, 1, .3, 1) var(--wait) backwards; }
[data-phase=play] > .title-reveal-soft { display: inline-block; animation: title-reveal-blur var(--time) cubic-bezier(.2, .6, .3, 1) var(--wait) backwards; }
.title-reveal-ink {
  -webkit-text-fill-color: transparent;
  background: linear-gradient(90deg, currentColor 48%, color-mix(in oklab, currentColor 18%, transparent) 52%) 0 0 / 210% 100% text;
  -webkit-background-clip: text;
  animation: title-reveal-wipe var(--time) cubic-bezier(.4, 0, .3, 1) both;
}
@media (prefers-reduced-motion: reduce) { .title-reveal, .title-reveal * { animation: none !important; } }
@media print { .title-reveal, .title-reveal * { animation: none !important; opacity: 1 !important; -webkit-text-fill-color: currentColor !important; } }
`;

const splitter = new Intl.Segmenter();

/** Letters on their own lose the space that belongs to a pair, such as AV. This gives it back, so nothing jumps at the end. */
function readPairs(element: HTMLElement) {
  const pen = document.createElement("canvas").getContext("2d");
  if (!pen) return;
  pen.font = getComputedStyle(element).font;
  const wide = (text: string) => pen.measureText(text).width;
  for (const letter of element.querySelectorAll<HTMLElement>(".title-reveal-word i + i")) {
    const [one, two] = [letter.previousSibling!.textContent!, letter.textContent!];
    letter.style.marginInlineStart = `${wide(one + two) - wide(one) - wide(two)}px`;
  }
}

export function TitleReveal({ children, as: Tag = "h2", by = "words", className, ref, ...props }: TitleRevealProps) {
  const root = useRef<HTMLHeadingElement>(null);
  useImperativeHandle(ref, () => root.current!, []);
  // On the page from the server it waits, and shows by itself after two seconds. So nothing stays hidden without scripts.
  const [phase, setPhase] = useState<"wait" | "hold" | "play" | "done">("wait");
  const [lines, setLines] = useState<number[]>([]);

  useEffect(() => {
    const element = root.current!;
    let first = true;
    const observer = new IntersectionObserver(
      ([{ isIntersecting, boundingClientRect: box }]) => {
        // Already readable, because scripts came late, or less motion is asked for. Then it stays.
        const isShown = first && Number(getComputedStyle(element).opacity) > 0;
        first = false;
        const isPast = box.bottom < 0;
        if (!isIntersecting && !isPast) {
          if (!matchMedia("(prefers-reduced-motion: reduce)").matches) setPhase("hold");
          return;
        }
        observer.disconnect();
        if (isShown || isPast) return setPhase("done");
        // Words with the same top are on the same line.
        const tops = [...element.querySelectorAll<HTMLElement>(".title-reveal-word")].map((word) => word.offsetTop);
        const rows = [...new Set(tops)];
        setLines(tops.map((top) => rows.indexOf(top)));
        readPairs(element);
        setPhase("play");
      },
      { rootMargin: "0px 0px -10% 0px" },
    );
    observer.observe(element);
    return () => observer.disconnect();
  }, []);

  const words = children.split(/\s+/).filter(Boolean);
  const isLetters = by === "letters";
  const letters = isLetters ? words.map((word) => Array.from(splitter.segment(word), ({ segment }) => segment)) : [];
  const letterGap = Math.min(28, 700 / letters.flat().length);
  // Long titles do not take longer than short ones.
  const waitOf = (index: number) => (by === "lines" ? (lines[index] ?? 0) * 110 : index * Math.min(60, 500 / words.length));

  return (
    <Tag
      ref={root}
      data-slot="title-reveal"
      data-phase={phase}
      onAnimationEnd={({ target, currentTarget }) => {
        // After the last word, or its last letter, it is plain text again.
        const last = isLetters ? currentTarget.querySelector(".title-reveal-word:last-child i:last-child") : currentTarget.lastElementChild;
        if (phase === "play" && (by === "wipe" || last?.contains(target as Node))) setPhase("done");
      }}
      className={cn("title-reveal text-balance", className)}
      {...props}
    >
      <style href="presets-title-reveal" precedence="default">
        {css}
      </style>
      {phase === "done" || by === "wipe" ? (
        <span className={cn(phase === "play" && "title-reveal-ink")} style={{ "--time": `${Math.min(700 + words.length * 60, 1500)}ms` } as CSSProperties}>
          {children}
        </span>
      ) : (
        <>
          {isLetters && <span className="sr-only">{children}</span>}
          {words.map((word, index) => (
            <Fragment key={index}>
              {index > 0 && " "}
              {by === "blur" ? (
                <span className="title-reveal-soft" style={{ "--time": "800ms", "--wait": `${waitOf(index)}ms` } as CSSProperties}>
                  {word}
                </span>
              ) : isLetters ? (
                <span aria-hidden="true" className="title-reveal-word">
                  {letters[index].map((letter, place) => (
                    <i key={place} style={{ "--time": "650ms", "--wait": `${(letters.slice(0, index).flat().length + place) * letterGap}ms` } as CSSProperties}>
                      {letter}
                    </i>
                  ))}
                </span>
              ) : (
                <span className="title-reveal-word">
                  <span style={{ "--time": by === "lines" ? "900ms" : "700ms", "--wait": `${waitOf(index)}ms` } as CSSProperties}>{word}</span>
                </span>
              )}
            </Fragment>
          ))}
        </>
      )}
    </Tag>
  );
}
