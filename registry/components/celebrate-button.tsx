"use client";

import { useEffect, useImperativeHandle, useRef } from "react";
import { ActionButton, type ActionButtonProps } from "@/components/presets/action-button";

const colors = ["--chart-1", "--chart-2", "--chart-3", "--chart-5", "--chart-6", "--warning"];
const between = (from: number, to: number) => from + Math.random() * (to - from);

/** Throws a handful of paper out from behind an element, once. Presses go through it, and it is gone after a second. */
export function celebrate(from: Element, pieces = 36) {
  if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
  const box = from.getBoundingClientRect();
  // Colors come from the element, so they are right in a dark part of a light page.
  const theme = getComputedStyle(from);
  const layer = document.createElement("div");
  layer.dataset.slot = "celebration";
  layer.setAttribute("aria-hidden", "true");
  layer.style.cssText = "position:fixed;inset:0;overflow:clip;contain:strict;pointer-events:none;z-index:2147483647";

  const animations = Array.from({ length: pieces }, (_, index) => {
    // Pieces leave all along the top edge, each a little away from the middle, like a fan.
    const place = (index + 0.5) / pieces;
    const angle = (place - 0.5) * 2.1 + between(-0.2, 0.2);
    const speed = between(380, 980);
    const round = index % 4 === 0;
    const width = round ? 8 : between(6, 8);
    const paper = document.createElement("span");
    paper.style.cssText = `position:absolute;left:${box.left + box.width * (0.08 + place * 0.84) - width / 2}px;top:${box.top}px;width:${width}px;height:${round ? 8 : between(10, 14)}px;border-radius:${round ? "50%" : "1.5px"};background:${theme.getPropertyValue(colors[index % colors.length])}`;
    layer.append(paper);

    const turn = between(-400, 400);
    const flips = between(1, 2.5) * 360;
    const steps = 20;
    const time = between(0.9, 1.25);
    const frames = Array.from({ length: steps + 1 }, (_, step): Keyframe => {
      const seconds = (step / steps) * time;
      // Air slows the paper down fast. Then it only sinks.
      const slowed = (1 - Math.exp(-4.5 * seconds)) / 4.5;
      const x = Math.sin(angle) * speed * slowed;
      const y = -Math.cos(angle) * speed * slowed + 130 * seconds * seconds;
      return {
        transform: `translate(${x.toFixed(1)}px, ${y.toFixed(1)}px) rotate(${((turn * step) / steps).toFixed(0)}deg) rotateX(${((flips * step) / steps).toFixed(0)}deg)`,
        // Not there at the very start, or all pieces would sit in a row on the edge.
        opacity: step ? Math.min(1, (1 - step / steps) * 3.5) : 0,
      };
    });
    return paper.animate(frames, { duration: time * 1000, fill: "forwards" });
  });

  document.body.append(layer);
  Promise.allSettled(animations.map(({ finished }) => finished)).then(() => layer.remove());
}

export type CelebrateButtonProps = ActionButtonProps;

/** An action button for the one big moment. The paper flies when it is done, not when it is pressed, and never after a failure. */
export function CelebrateButton({ onAction, status, resetAfter = 0, ref, ...props }: CelebrateButtonProps) {
  const button = useRef<HTMLButtonElement>(null);
  useImperativeHandle(ref, () => button.current!, []);
  const last = useRef(status);

  useEffect(() => {
    // Not for something that was already done when the page opened.
    if (status === "done" && last.current !== "done" && button.current) celebrate(button.current);
    last.current = status;
  }, [status]);

  return (
    <ActionButton
      ref={button}
      status={status}
      resetAfter={resetAfter}
      onAction={async () => {
        await onAction?.();
        if (button.current?.isConnected) celebrate(button.current);
      }}
      {...props}
    />
  );
}
