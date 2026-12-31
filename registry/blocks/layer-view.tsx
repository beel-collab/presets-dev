"use client";

import { type ComponentProps, type CSSProperties, type ReactNode, useEffect, useImperativeHandle, useRef, useState } from "react";
import { cn } from "@/lib/utils";

export interface ViewLayer {
  title: string;
  /** One line about this layer. */
  text: string;
  /** What is on this layer, as large as the screen. Leave the rest empty, so the layers below show through. */
  picture: ReactNode;
}

export interface LayerViewProps extends Omit<ComponentProps<"section">, "title" | "children"> {
  title: string;
  text?: ReactNode;
  /** Three to six layers. The first one is on top, the last one is the device or the page itself. */
  layers: ViewLayer[];
  /** Shown before the screen comes apart. */
  before?: string;
  /** Shown when it is together again. */
  after?: string;
  /** The size of the screen and its corners in rem. All layers have it, and it gets smaller by itself on a phone. */
  width?: number;
  height?: number;
  corners?: number;
}

/** The parts of the scrolling: it comes apart until the first number, shows one layer after the other until the second, then closes. */
const [opened, closing] = [0.24, 0.86];

// --p goes from 0 to 1 while people scroll, and --o says how far the screen is apart. Everything else follows from them in CSS.
const css = `
[data-slot=layer-view] { --p: 0; }
[data-slot=layer-view-stage] {
  --a: clamp(0, min((var(--p) - 0.04) / 0.18, (0.985 - var(--p)) / 0.115), 1);
  --o: calc(var(--a) * var(--a) * (3 - 2 * var(--a)));
  --turn: 38deg; --tip: 54deg; --gap: 7.5rem; --beside: 0rem;
  --need-x: calc(var(--w) * cos(var(--turn)) + var(--h) * sin(var(--turn)));
  --need-y: calc((var(--w) * sin(var(--turn)) + var(--h) * cos(var(--turn))) * cos(var(--tip)) + var(--gaps) * var(--gap) * sin(var(--tip)));
  --flat: min(1.15, tan(atan2(92cqw, var(--w))), tan(atan2(99cqh, var(--h))));
  --apart: min(1.15, tan(atan2(100cqw - var(--beside), var(--need-x))), tan(atan2(100cqh, var(--need-y))));
  --fit: calc(var(--flat) + (var(--apart) - var(--flat)) * var(--o));
  --center-x: calc(50cqw - var(--beside) / 2 * var(--o));
}
[data-slot=layer-view-layer] {
  left: var(--center-x); top: 50cqh; margin: calc(var(--h) / -2) 0 0 calc(var(--w) / -2); width: var(--w); height: var(--h);
  transform: scale(var(--fit)) rotateX(calc(var(--tip) * var(--o))) rotateZ(calc(var(--turn) * -1 * var(--o))) translateZ(calc(var(--up) * var(--gap) * var(--o)));
}
[data-slot=layer-view-plate] { opacity: var(--o); }
/* A line from the right corner of each layer to its name. */
[data-slot=layer-view-name] {
  display: none; left: calc(var(--center-x) + var(--need-x) / 2 * var(--fit));
  top: calc(50cqh + ((var(--h) * cos(var(--turn)) - var(--w) * sin(var(--turn))) / 2 * cos(var(--tip)) - var(--up) * var(--gap) * sin(var(--tip))) * var(--fit));
}
[data-slot=layer-view-names] { opacity: clamp(0, var(--o) * 8 - 7, 1); }
@container layers (min-width: 40rem) {
  [data-slot=layer-view-stage] { --beside: 11rem; }
  [data-slot=layer-view-name] { display: flex; }
}
@media (prefers-reduced-motion: reduce), (scripting: none), print {
  [data-slot=layer-view] { --p: 0.5 !important; }
  [data-slot=layer-view-line] { grid-area: auto !important; opacity: 1 !important; }
  [data-slot=layer-view-steps], [data-slot=layer-view-hint] { display: none; }
}
`;

/** A screen of your product that comes apart into its layers while people scroll, shows each one, and closes again. */
export function LayerView({
  title,
  text,
  layers,
  before = "Scroll to look inside",
  after = "All together again",
  width = 18,
  height = 37,
  corners = 2.9,
  className,
  style,
  ref,
  ...props
}: LayerViewProps) {
  const root = useRef<HTMLElement>(null);
  useImperativeHandle(ref, () => root.current!, []);
  const count = layers.length;
  // -1 before it comes apart, then the layer people look at, and `count` when it is closed again.
  const [step, setStep] = useState(-1);

  useEffect(() => {
    const section = root.current!;
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    let frame = 0;
    let shown = -1;
    let last = 0;
    function move(time: number) {
      const box = section.getBoundingClientRect();
      const goal = Math.min(Math.max(-box.top / (box.height - innerHeight), 0), 1);
      // Follows the scrolling closely, but without the steps of a mouse wheel. The first time it is there at once.
      const next = shown < 0 ? goal : shown + (goal - shown) * (1 - Math.exp(-Math.min(time - last, 50) / 80));
      last = time;
      const isThere = Math.abs(goal - next) < 0.0005;
      shown = isThere ? goal : next;
      section.style.setProperty("--p", shown.toFixed(4));
      const at = Math.floor(((shown - opened) / (closing - opened)) * count);
      setStep(shown < opened ? -1 : shown >= closing ? count : Math.min(at, count - 1));
      frame = isThere ? 0 : requestAnimationFrame(move);
    }
    function start() {
      if (frame) return;
      last = performance.now();
      frame = requestAnimationFrame(move);
    }
    start();
    addEventListener("scroll", start, { passive: true });
    addEventListener("resize", start);
    return () => {
      cancelAnimationFrame(frame);
      removeEventListener("scroll", start);
      removeEventListener("resize", start);
    };
  }, [count]);

  const isLooking = step >= 0 && step < count;
  const line = "transition-opacity duration-300 [grid-area:1/1] data-[on=false]:opacity-0 data-[on=false]:duration-100";
  /** Layers in the middle stay where they are, and the others go up or down. */
  const up = (index: number) => ({ "--up": (count - 1) / 2 - index }) as CSSProperties;

  return (
    <section
      ref={root}
      data-slot="layer-view"
      aria-label={title}
      className={cn("w-full [container:layers/inline-size] motion-safe:h-(--long)", className)}
      style={{ "--long": `calc(100svh + ${count + 2} * 45svh)`, ...style } as CSSProperties}
      {...props}
    >
      <style href="layer-view" precedence="default">
        {css}
      </style>
      <div className="top-(--header-height,0px) mx-auto flex h-[min(calc(100svh-var(--header-height,0px)),62rem)] min-h-144 max-w-6xl flex-col gap-y-5 overflow-clip px-4 py-8 motion-safe:sticky @2xl/layers:px-10 @5xl/layers:grid @5xl/layers:grid-cols-[19rem_minmax(0,1fr)] @5xl/layers:grid-rows-[1fr_auto_auto_1fr] @5xl/layers:gap-x-8 @5xl/layers:py-12">
        <div className="@5xl/layers:row-start-2">
          <h2 className="max-w-xl text-3xl font-semibold tracking-tight text-balance @3xl/layers:text-[2.625rem] @3xl/layers:leading-[1.15]">{title}</h2>
          {text && <p className="mt-3 max-w-lg text-base text-pretty text-muted-foreground @3xl/layers:text-lg">{text}</p>}
        </div>

        <div className="order-last @5xl/layers:order-none @5xl/layers:row-start-3 @5xl/layers:mt-5">
          <div data-slot="layer-view-steps" aria-hidden="true" className="mb-4 flex gap-1.5">
            {layers.map(({ title: name }, index) => (
              <span key={name} data-on={step === index} data-done={step > index} className="h-1 w-5 rounded-full bg-foreground/15 transition-[width,background-color] duration-300 ease-[cubic-bezier(0.16,1,0.3,1)] data-[done=true]:bg-primary/45 data-[on=true]:w-9 data-[on=true]:bg-primary" />
            ))}
          </div>
          <div className="grid gap-y-3">
            <ol className="contents">
              {layers.map(({ title: name, text: about }, index) => (
                <li key={name} data-slot="layer-view-line" data-on={step === index} className={line}>
                  <h3 className="text-lg leading-snug font-semibold">{name}</h3>
                  <p className="mt-0.5 text-pretty text-muted-foreground">{about}</p>
                </li>
              ))}
            </ol>
            <p data-slot="layer-view-hint" aria-hidden="true" data-on={step < 0} className={cn(line, "flex items-center gap-2 self-start font-medium")}>
              <svg viewBox="0 0 24 24" className="size-5" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
                <path d="M12 5v14M6 13l6 6 6-6" />
              </svg>
              {before}
            </p>
            <p data-slot="layer-view-hint" aria-hidden="true" data-on={step === count} className={cn(line, "self-start font-medium")}>
              {after}
            </p>
          </div>
        </div>

        <div aria-hidden="true" inert className="relative min-h-0 flex-1 [container-type:size] @5xl/layers:col-start-2 @5xl/layers:row-span-4 @5xl/layers:row-start-1">
          <div data-slot="layer-view-stage" className="absolute inset-0" style={{ "--w": `${width}rem`, "--h": `${height}rem`, "--gaps": count - 1 } as CSSProperties}>
            {layers.map(({ title: name, picture }, index) => {
              const isLast = index === count - 1;
              return (
                <div
                  key={name}
                  data-slot="layer-view-layer"
                  data-on={isLooking && step === index}
                  // People look through the layers above the one that is shown, so those fade the most.
                  className={cn("group/layer absolute transition-opacity duration-400", isLooking && (index < step ? "opacity-15" : index > step && "opacity-60"))}
                  style={{ zIndex: count - index, ...up(index) }}
                >
                  <div
                    data-slot="layer-view-plate"
                    className={cn(
                      "absolute border border-dashed border-muted-foreground transition-[background-color,border-color,box-shadow] duration-400 group-data-[on=true]/layer:border-2 group-data-[on=true]/layer:border-solid group-data-[on=true]/layer:border-primary",
                      isLast ? "-inset-2 border-transparent" : "inset-0 bg-card/10 group-data-[on=true]/layer:bg-card/90 group-data-[on=true]/layer:shadow-xl",
                    )}
                    style={{ borderRadius: `${corners + (isLast ? 0.5 : 0)}rem` }}
                  />
                  <div className="relative size-full">{picture}</div>
                </div>
              );
            })}
            <div data-slot="layer-view-names">
              {layers.map(({ title: name }, index) => (
                <p
                  key={name}
                  data-slot="layer-view-name"
                  data-on={step === index}
                  className="absolute -translate-y-1/2 items-center gap-2 text-sm font-medium whitespace-nowrap text-muted-foreground transition-colors duration-300 data-[on=true]:font-semibold data-[on=true]:text-foreground"
                  style={up(index)}
                >
                  <span className={cn("-ms-1 size-2 rounded-full border border-muted-foreground bg-background transition-colors duration-300", step === index && "border-primary bg-primary")} />
                  <span className={cn("-ms-2 h-px w-7 bg-muted-foreground/50 transition-colors duration-300", step === index && "bg-primary")} />
                  {name}
                </p>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
