"use client";

import { type ComponentProps, useImperativeHandle, useLayoutEffect, useRef } from "react";
import { cn } from "@/lib/utils";

export interface RollingTextProps extends Omit<ComponentProps<"span">, "children"> {
  /** A short text on one line, such as "14:05", "$1,204" or "On time". */
  children: string;
  /** Which way it rolls. Without it, a lower number rolls down and everything else rolls up. */
  direction?: "up" | "down";
}

interface Letter {
  text: string;
  /** Pixels from the left of the text. */
  x: number;
  /** How far it is rolled away, counted in lines. */
  y: number;
}

/** For each new letter, the old letter in its place. Numbers are matched from the end, so tens stay under tens. */
export function matchPlaces(from: string[], to: string[]) {
  const pairs = new Map<number, number>();
  const least = Math.min(from.length, to.length);
  let start = 0;
  while (start < least && from[start] === to[start]) pairs.set(start, start++);
  let end = 0;
  while (end < least - start && from[from.length - 1 - end] === to[to.length - 1 - end]) end++;
  // One letter that two words happen to share looks lost on its own. The k in 4.8k is not a word.
  if (end === 1 && start + 1 < least && /\p{L}/u.test(to.at(-1)!) && !(/\d/.test(to.at(-2)!) && /\d/.test(from.at(-2)!))) end = 0;
  for (let step = 1; step <= end; step++) pairs.set(to.length - step, from.length - step);

  const [oldEnd, newEnd] = [from.length - end, to.length - end];
  const isNumber = /\d/.test(to[newEnd - 1] ?? "") && /\d/.test(from[oldEnd - 1] ?? "");
  for (let step = 0; step < Math.min(oldEnd, newEnd) - start; step++) {
    if (isNumber) pairs.set(newEnd - 1 - step, oldEnd - 1 - step);
    else pairs.set(start + step, start + step);
  }
  return pairs;
}

const toNumber = (text: string) => (/\d/.test(text) ? Number(text.replace(/[^\d.-]/g, "")) : NaN);
const splitter = new Intl.Segmenter();
const split = (text: string) => Array.from(splitter.segment(text), ({ segment }) => segment);

export function RollingText({ children, direction, className, ref, ...props }: RollingTextProps) {
  const root = useRef<HTMLSpanElement>(null);
  useImperativeHandle(ref, () => root.current!, []);
  const plain = useRef<HTMLSpanElement>(null);
  const stage = useRef<HTMLSpanElement>(null);
  const last = useRef(children);

  // The text itself is always plain text. The rolling letters lie over it, only while they move.
  useLayoutEffect(() => {
    const from = last.current;
    last.current = children;
    const [box, text, over] = [root.current!, plain.current!, stage.current!];
    if (from === children) return;
    const node = text.firstChild as Text | null;
    if (!node || matchMedia("(prefers-reduced-motion: reduce)").matches) return over.replaceChildren();

    const place = box.getBoundingClientRect();
    // A button around it may be pressed, and a pressed button is a little smaller.
    const scale = place.width / box.offsetWidth || 1;
    const measure = (value: string): Letter[] => {
      node.data = value;
      const [range, left] = [document.createRange(), box.getBoundingClientRect().left];
      let at = 0;
      return split(value).map((letter) => {
        range.setStart(node, at);
        range.setEnd(node, (at += letter.length));
        return { text: letter, x: (range.getBoundingClientRect().left - left) / scale, y: 0 };
      });
    };

    // A change in the middle of a change goes on from what is on the screen now.
    const moving = [...over.children].map((element) => {
      const now = element.getBoundingClientRect();
      return { text: element.textContent, x: (now.left - place.left) / scale, y: (now.top - place.top) / now.height, isGone: element.hasAttribute("data-gone") };
    });
    const oldWidth = place.width / scale;
    box.getAnimations().forEach((animation) => animation.cancel());
    const before = moving.length ? moving.filter(({ isGone }) => !isGone) : measure(from);
    const after = measure(children);
    const pairs = matchPlaces(before.map(({ text }) => text), after.map(({ text }) => text));
    const away = (direction ?? (toNumber(children) < toNumber(from) ? "down" : "up")) === "up" ? 1.2 : -1.2;

    over.replaceChildren();
    let changed = 0;
    const roll = (letter: Letter, to: Letter, isGone = false, delay = 0) => {
      const element = document.createElement("span");
      element.className = "absolute top-[0.1em] left-[1em] whitespace-pre";
      element.textContent = letter.text;
      if (isGone) element.dataset.gone = "";
      over.append(element);
      const place = ({ x, y }: Letter) => `${x}px ${y * 100}%`;
      element.animate({ translate: [place(letter), place(to)] }, { duration: 550, delay, easing: "cubic-bezier(0.2, 0.9, 0.25, 1)", fill: "both" });
    };
    const leave = (letter: Letter, delay = 0) => roll(letter, { ...letter, y: -away }, true, delay);

    const kept = new Set(pairs.values());
    after.forEach((letter, index) => {
      const old = before[pairs.get(index) ?? -1];
      if (old?.text === letter.text) return roll(old, letter);
      const delay = Math.min(changed++ * 30, 210);
      if (old) leave(old, delay);
      roll({ ...letter, y: (old?.y ?? 0) + away }, letter, false, delay);
    });
    [...before.filter((_, index) => !kept.has(index)), ...moving.filter(({ isGone }) => isGone)].forEach((letter) => leave(letter));

    const time = 550 + Math.min(changed * 30, 210);
    box.animate({ width: [`${oldWidth}px`, `${box.offsetWidth}px`] }, { duration: 400, easing: "cubic-bezier(0.2, 0.9, 0.25, 1)" });
    text.getAnimations().forEach((animation) => animation.cancel());
    const hidden = text.animate({ opacity: [0, 0] }, time);
    hidden.onfinish = () => over.replaceChildren();
  }, [children, direction]);

  return (
    <span ref={root} data-slot="rolling-text" className={cn("relative inline-block whitespace-pre tabular-nums", className)} {...props}>
      <span ref={plain}>{children}</span>
      {/* A little larger than the text, so the soft edge does not cut the tail of a letter. */}
      <span
        ref={stage}
        aria-hidden="true"
        dir="ltr"
        className="pointer-events-none absolute -inset-x-[1em] -inset-y-[0.1em] overflow-clip select-none [mask-image:linear-gradient(transparent,#000_16%,#000_84%,transparent)]"
      />
    </span>
  );
}
