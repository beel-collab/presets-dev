"use client";

import { type ComponentProps, useImperativeHandle, useLayoutEffect, useRef } from "react";
import { cn } from "@/lib/utils";

export interface TextMorphProps extends Omit<ComponentProps<"span">, "children"> {
  /** One to four words. When they change, the letters that stay slide to their new place. */
  children: string;
}

interface Letter {
  text: string;
  /** How far from the left of the text, in pixels. */
  x: number;
}

const ease = "cubic-bezier(0.3, 0, 0.1, 1)";

/** Letters that people see as one stay one. Joined scripts change shape inside a word, so there a word stays whole. */
function split(text: string) {
  if (/\p{Script=Arabic}|\p{Script=Devanagari}|\p{Script=Bengali}|\p{Script=Tamil}|\p{Script=Telugu}/u.test(text)) return text.match(/\s+|\S+/g) ?? [];
  return Array.from(new Intl.Segmenter().segment(text), ({ segment }) => segment);
}

/** Pairs of places that hold the same letters. Only groups count: one single letter that flies across a word looks like a mistake. */
export function sharedLetters(a: string[], b: string[]): [number, number][] {
  let [size, fromA, fromB] = [0, 0, 0];
  for (let i = 0; i < a.length; i++)
    for (let j = 0; j < b.length; j++) {
      let length = 0;
      while (i + length < a.length && a[i + length] === b[j + length]) length++;
      if (length > size) [size, fromA, fromB] = [length, i, j];
    }
  if (a.slice(fromA, fromA + size).join("").trim().length < 2) return [];
  const before = sharedLetters(a.slice(0, fromA), b.slice(0, fromB));
  const after = sharedLetters(a.slice(fromA + size), b.slice(fromB + size));
  return [
    ...before,
    ...Array.from({ length: size }, (_, index): [number, number] => [fromA + index, fromB + index]),
    ...after.map(([i, j]): [number, number] => [i + fromA + size, j + fromB + size]),
  ];
}

/** Text that changes into other text. The letters both have slide over, and the others fade. */
export function TextMorph({ children, className, ref, ...props }: TextMorphProps) {
  const root = useRef<HTMLSpanElement>(null);
  useImperativeHandle(ref, () => root.current!, []);
  const plain = useRef<HTMLSpanElement>(null);
  const stage = useRef<HTMLSpanElement>(null);
  const last = useRef(children);

  // The text itself is always plain text. The moving letters lie over it, only while they move.
  useLayoutEffect(() => {
    const from = last.current;
    last.current = children;
    const [box, text, over] = [root.current!, plain.current!, stage.current!];
    if (from === children) return;
    if (!text.firstChild || matchMedia("(prefers-reduced-motion: reduce)").matches) return over.replaceChildren();

    // A change in the middle of a change goes on from what is on the screen now.
    const moving = [...over.children].map((element) => {
      const style = getComputedStyle(element);
      const [x, y = 0] = style.translate.split(" ").map((part) => parseFloat(part) || 0);
      return { text: element.textContent, x: parseFloat(style.left) + x, y, opacity: Number(style.opacity), isGone: element.hasAttribute("data-gone") };
    });
    const widthNow = () => parseFloat(getComputedStyle(box).width);
    const resizing = box.getAnimations();
    let oldWidth = widthNow();
    resizing.forEach((animation) => animation.cancel());

    // The button around it may be pressed, and a pressed button is a little smaller.
    const scale = box.getBoundingClientRect().width / widthNow() || 1;
    const measure = (value: string): Letter[] => {
      const node = text.firstChild as Text;
      node.data = value;
      const start = box.getBoundingClientRect().left;
      const range = document.createRange();
      let at = 0;
      return split(value).map((letter) => {
        range.setStart(node, at);
        range.setEnd(node, (at += letter.length));
        return { text: letter, x: (range.getBoundingClientRect().left - start) / scale };
      });
    };
    const before = moving.length ? moving.filter(({ isGone }) => !isGone) : measure(from).map((letter) => ({ ...letter, y: 0, opacity: 1, isGone: false }));
    if (!resizing.length) {
      (text.firstChild as Text).data = from;
      oldWidth = widthNow();
    }
    const after = measure(children);
    const pairs = new Map(sharedLetters(before.map(({ text }) => text), after.map(({ text }) => text)).map(([i, j]) => [j, i]));
    const stays = new Set(pairs.values());

    over.replaceChildren();
    const put = ({ text, x }: Letter, frames: Keyframe[], options: KeyframeAnimationOptions) => {
      const element = document.createElement("span");
      element.className = "absolute top-0 whitespace-pre";
      element.style.left = `${x}px`;
      element.textContent = text;
      over.append(element);
      return { element, animation: element.animate(frames, { fill: "both", ...options }) };
    };
    for (const letter of [...before.filter((_, index) => !stays.has(index)), ...moving.filter(({ isGone }) => isGone)])
      put(letter, [{ opacity: letter.opacity, translate: `0 ${letter.y}px` }, { opacity: 0, translate: "0 -0.35em" }], { duration: 140, easing: "ease-in" }).element.dataset.gone = "";
    let fresh = 0;
    after.forEach((letter, index) => {
      const old = before[pairs.get(index) ?? -1];
      if (old) put(letter, [{ opacity: old.opacity, translate: `${old.x - letter.x}px ${old.y}px` }, { opacity: 1, translate: "0 0" }], { duration: 300, easing: ease });
      else put(letter, [{ opacity: 0, translate: "0 0.35em" }, { opacity: 1, translate: "0 0" }], { duration: 180, delay: 100 + Math.min(fresh++ * 15, 90), easing: "ease-out" });
    });

    box.animate({ width: [`${oldWidth}px`, `${widthNow()}px`] }, { duration: 300, easing: ease });
    text.getAnimations().forEach((animation) => animation.cancel());
    const hidden = text.animate({ opacity: [0, 0] }, 380);
    hidden.onfinish = () => over.replaceChildren();
  }, [children]);

  return (
    <span ref={root} data-slot="text-morph" className={cn("relative inline-block whitespace-pre", className)} {...props}>
      <span ref={plain}>{children}</span>
      <span ref={stage} aria-hidden="true" dir="ltr" className="pointer-events-none absolute inset-0 select-none" />
    </span>
  );
}
