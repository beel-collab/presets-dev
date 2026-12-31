"use client";

import { type ComponentProps, useCallback, useEffect, useImperativeHandle, useRef } from "react";
import { cn } from "@/lib/utils";

export interface WaveTextProps extends Omit<ComponentProps<"span">, "children"> {
  /** A few words, as one text. */
  children: string;
  /** Change this value to play the wave once, such as a count that goes up. */
  play?: string | number;
}

const splitter = new Intl.Segmenter();

/** Letters that move in one wave when the text, or the link or button around it, is pointed at or gets focus. */
export function WaveText({ children, play, className, ref, ...props }: WaveTextProps) {
  const root = useRef<HTMLSpanElement>(null);
  useImperativeHandle(ref, () => root.current!, []);
  const plain = useRef<HTMLSpanElement>(null);
  const stage = useRef<HTMLSpanElement>(null);

  // At rest it is plain text. For the wave, each letter gets a copy in exactly the same place.
  const wave = useCallback(() => {
    const [box, text, over] = [root.current!, plain.current!, stage.current!];
    const node = text.firstChild;
    // One wave ends before the next one starts.
    if (!node || over.childElementCount || matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    const place = box.getBoundingClientRect();
    const scale = place.width / box.offsetWidth || 1;
    const range = document.createRange();
    const letters = Array.from(splitter.segment(node.textContent!)).filter(({ segment }) => segment.trim());
    // A long text takes no more time than a short one.
    const gap = Math.min(35, 500 / letters.length);
    const copies = letters.map(({ segment, index }) => {
      range.setStart(node, index);
      range.setEnd(node, index + segment.length);
      const { left, top } = range.getBoundingClientRect();
      const copy = document.createElement("span");
      copy.className = "absolute leading-none whitespace-pre";
      copy.textContent = segment;
      return { copy, left: (left - place.left) / scale, top: (top - place.top) / scale };
    });
    over.replaceChildren(...copies.map(({ copy }) => copy));
    // The height of a line differs from the height of a letter, so the first copy tells how far off it is.
    range.selectNodeContents(copies[0].copy);
    const shift = (range.getBoundingClientRect().top - over.getBoundingClientRect().top) / scale;
    copies.forEach(({ copy, left, top }, index) => {
      copy.style.left = `${left}px`;
      copy.style.top = `${top - shift}px`;
      copy.animate(
        { translate: ["0 0", "0 -0.25em", "0 0.05em", "0 0"], offset: [0, 0.4, 0.75, 1], easing: ["cubic-bezier(0.2, 0.6, 0.4, 1)", "cubic-bezier(0.5, 0, 0.4, 1)", "ease-out"] },
        { duration: 560, delay: index * gap },
      );
    });
    const hidden = text.animate({ opacity: [0, 0] }, 560 + letters.length * gap);
    hidden.onfinish = hidden.oncancel = () => over.replaceChildren();
  }, []);

  useEffect(() => {
    const host = root.current!.closest<HTMLElement>("a, button") ?? root.current!;
    const focus = () => host.matches(":focus-visible") && wave();
    host.addEventListener("pointerenter", wave);
    host.addEventListener("focus", focus);
    return () => {
      host.removeEventListener("pointerenter", wave);
      host.removeEventListener("focus", focus);
    };
  }, [wave]);

  const played = useRef(play);
  useEffect(() => {
    if (played.current === play) return;
    played.current = play;
    wave();
  }, [play, wave]);

  // New words end the wave of the old ones.
  useEffect(() => {
    const text = plain.current!;
    return () => text.getAnimations().forEach((animation) => animation.cancel());
  }, [children]);

  return (
    <span ref={root} data-slot="wave-text" className={cn("relative inline-block", className)} {...props}>
      <span ref={plain}>{children}</span>
      <span ref={stage} aria-hidden="true" className="pointer-events-none absolute inset-0 select-none" />
    </span>
  );
}
