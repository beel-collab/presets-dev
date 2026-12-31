"use client";

import { type ComponentProps, type CSSProperties, type PointerEvent, useEffect, useImperativeHandle, useRef } from "react";
import { cn } from "@/lib/utils";

// Where the pointer is, from -1 to 1, and how much light there is. The parts inside follow these three numbers.
// They are transitions, so a new place starts from where the card is now.
const css = `
@property --tilt-x { syntax: "<number>"; inherits: true; initial-value: 0; }
@property --tilt-y { syntax: "<number>"; inherits: true; initial-value: 0; }
@property --tilt-light { syntax: "<number>"; inherits: true; initial-value: 0; }
[data-slot=tilt-card] { transition: --tilt-x 400ms, --tilt-y 400ms, --tilt-light 400ms; transition-timing-function: cubic-bezier(0.2, 0.7, 0.2, 1); }
[data-slot=tilt-card-face] {
  transform: perspective(56rem) rotateX(calc(var(--tilt-y) * var(--tilt) * -1)) rotateY(calc(var(--tilt-x) * var(--tilt))) scale(calc(1 + var(--tilt-light) * 0.015));
  /* The one close to the card stays. The wide one falls away from the light, and the card seems to lift. */
  box-shadow: 0 1px 2px rgb(0 0 0 / 0.12), calc(var(--tilt-x) * -14px) calc(12px + var(--tilt-light) * 10px - var(--tilt-y) * 10px) calc(28px + var(--tilt-light) * 20px) -10px rgb(0 0 0 / calc(0.22 + var(--tilt-light) * 0.1));
}
/* The light is a lamp above the pointer: a soft pool, a shaded far side, and an edge that shines where the light meets it. */
[data-slot=tilt-card-light] { --at: calc(50% + var(--tilt-x) * 50%) calc(50% + var(--tilt-y) * 50%); }
[data-slot=tilt-card-light]::before {
  content: ""; position: absolute; inset: 0; border-radius: inherit; opacity: var(--tilt-light);
  background: radial-gradient(farthest-side circle at var(--at), rgb(255 255 255 / 0.2), rgb(255 255 255 / 0.07) 35%, transparent 75%), radial-gradient(farthest-corner circle at var(--at), transparent 35%, rgb(0 0 0 / 0.14));
}
[data-slot=tilt-card-light]::after {
  content: ""; position: absolute; inset: 0; border-radius: inherit; padding: 1px; opacity: calc(0.35 + var(--tilt-light) * 0.65);
  background: radial-gradient(farthest-side circle at var(--at), rgb(255 255 255 / 0.95), rgb(255 255 255 / 0.12) 70%);
  mask: linear-gradient(#000 0 0) content-box exclude, linear-gradient(#000 0 0);
}
[data-slot=tilt-foil] {
  /* Fine lines pressed into silver. Only a breath of color, as on a real seal. */
  background:
    repeating-linear-gradient(115deg, rgb(0 0 0 / 0.07) 0 1px, transparent 1px 3px),
    linear-gradient(115deg, #b9bec6, #f7f5f0 12%, #c3d0da 24%, #f3eef4 36%, #b4bcc4 50%, #f8f6ee 62%, #c9d8d2 74%, #f2eef6 88%, #b9bec6) calc(50% + var(--tilt-x) * 45%) calc(50% + var(--tilt-y) * 45%) / 280% 280%;
}
[data-slot=tilt-layer] { translate: calc(var(--tilt-x) * var(--depth)) calc(var(--tilt-y) * var(--depth)); }
@media (prefers-reduced-motion: reduce) { [data-slot=tilt-card] { transition: none; } }
@media print { [data-slot=tilt-card-face] { box-shadow: none; } }
`;

export interface TiltCardProps extends ComponentProps<"div"> {
  /** How far it turns at the edge, in degrees. Up to 12 looks calm. */
  tilt?: number;
  /** Turns once by itself when people first see it, so they notice that it can. */
  hint?: boolean;
}

/** Turns with the pointer and catches light. The card itself is what you put in it. Give both the same round corners. */
export function TiltCard({ tilt = 8, hint = false, className, style, children, onPointerMove, onPointerLeave, onPointerCancel, ref, ...props }: TiltCardProps) {
  const root = useRef<HTMLDivElement>(null);
  useImperativeHandle(ref, () => root.current!, []);
  const isTouched = useRef(false);

  function turn(x: number, y: number, light: number) {
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    root.current?.style.setProperty("--tilt-x", x.toFixed(3));
    root.current?.style.setProperty("--tilt-y", y.toFixed(3));
    root.current?.style.setProperty("--tilt-light", String(light));
  }
  function follow(event: PointerEvent<HTMLDivElement>) {
    isTouched.current = true;
    const box = event.currentTarget.getBoundingClientRect();
    const place = (at: number, from: number, size: number) => Math.min(Math.max(((at - from) / size) * 2 - 1, -1), 1);
    turn(place(event.clientX, box.left, box.width), place(event.clientY, box.top, box.height), 1);
  }

  useEffect(() => {
    if (!hint) return;
    let timer: ReturnType<typeof setTimeout>;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return;
        observer.disconnect();
        if (isTouched.current) return;
        turn(-0.8, -0.5, 1);
        timer = setTimeout(() => !isTouched.current && turn(0, 0, 0), 500);
      },
      { threshold: 0.8 },
    );
    observer.observe(root.current!);
    return () => {
      observer.disconnect();
      clearTimeout(timer);
    };
  }, [hint]);

  return (
    // The pointer is followed on this box, which stands still. On the card that turns, the edge would run away from it.
    <div
      ref={root}
      data-slot="tilt-card"
      className={cn("grid w-full min-w-0 touch-pan-y rounded-xl", className)}
      style={{ "--tilt": `${tilt}deg`, ...style } as CSSProperties}
      onPointerMove={(event) => {
        onPointerMove?.(event);
        follow(event);
      }}
      onPointerLeave={(event) => {
        onPointerLeave?.(event);
        turn(0, 0, 0);
      }}
      onPointerCancel={(event) => {
        onPointerCancel?.(event);
        turn(0, 0, 0);
      }}
      {...props}
    >
      <style href="tilt-card" precedence="default">
        {css}
      </style>
      <div data-slot="tilt-card-face" className="relative isolate grid min-w-0 rounded-[inherit]">
        {children}
        <span data-slot="tilt-card-light" aria-hidden="true" className="pointer-events-none absolute inset-0 rounded-[inherit]" />
      </div>
    </div>
  );
}

export interface TiltLayerProps extends ComponentProps<"div"> {
  /** How far it moves at the edge, in pixels. A higher number looks closer, and a number below zero looks further away. */
  depth: number;
}

/** A part of the card that is closer or further away than the rest. */
export function TiltLayer({ depth, className, style, ...props }: TiltLayerProps) {
  return <div data-slot="tilt-layer" className={cn("min-w-0", className)} style={{ "--depth": `${depth}px`, ...style } as CSSProperties} {...props} />;
}

/** Silver foil that changes with the angle, such as a seal or a stripe. Give it a size, and cut a shape with a mask or a clip-path. */
export function TiltFoil({ className, ...props }: ComponentProps<"span">) {
  return <span data-slot="tilt-foil" aria-hidden="true" className={cn("block", className)} {...props} />;
}
