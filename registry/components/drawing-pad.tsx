"use client";

import { Radio } from "@base-ui/react/radio";
import { RadioGroup } from "@base-ui/react/radio-group";
import { type ComponentProps, type KeyboardEvent, type PointerEvent, useId, useRef, useState } from "react";
import { Button } from "@/components/presets/button";
import { addPoint, type DrawnPoint, toPath, toShape } from "@/components/presets/drawing-pad-shapes";
import { Switch } from "@/components/presets/switch";
import { cn } from "@/lib/utils";

const colors = {
  ink: { label: "Ink", stroke: "stroke-foreground", dot: "bg-foreground", token: "--foreground" },
  blue: { label: "Blue", stroke: "stroke-info", dot: "bg-info", token: "--info" },
  orange: { label: "Orange", stroke: "stroke-chart-2", dot: "bg-chart-2", token: "--chart-2" },
  green: { label: "Green", stroke: "stroke-chart-4", dot: "bg-chart-4", token: "--chart-4" },
  pink: { label: "Pink", stroke: "stroke-chart-5", dot: "bg-chart-5", token: "--chart-5" },
};
export type DrawingColor = keyof typeof colors;

/** One line, from pen down to pen up. The pad is always 800 wide and 500 high, on every screen. */
export interface DrawingLine {
  color: DrawingColor;
  path: string;
  /** What the hand drew, when the line was made neat. The first undo brings it back. */
  drawn?: string;
}

export interface DrawingPadProps extends Omit<ComponentProps<"div">, "children" | "defaultValue" | "onChange"> {
  value?: DrawingLine[];
  defaultValue?: DrawingLine[];
  /** Called after each line, and after undo and clear. */
  onValueChange?: (lines: DrawingLine[]) => void;
  /** Turns rough lines, circles and boxes into neat ones, until people switch it off. */
  defaultNeat?: boolean;
  /** Shows while the pad is empty. */
  placeholder?: string;
}

const none: DrawingLine[] = [];

export function DrawingPad({ value, defaultValue = none, onValueChange, defaultNeat = false, placeholder = "Draw here", className, onKeyDown, ...props }: DrawingPadProps) {
  const id = useId();
  const [inner, setInner] = useState(defaultValue);
  const lines = value ?? inner;
  const [points, setPoints] = useState<DrawnPoint[]>();
  const [color, setColor] = useState<DrawingColor>("ink");
  const [neat, setNeat] = useState(defaultNeat);
  const [message, setMessage] = useState("");
  const paper = useRef<SVGSVGElement>(null);

  function save(next: DrawingLine[]) {
    setInner(next);
    onValueChange?.(next);
  }

  /** From the screen to the paper, which can be shown at any size. */
  function place({ clientX, clientY }: { clientX: number; clientY: number }): DrawnPoint {
    const { x, y } = new DOMPoint(clientX, clientY).matrixTransform(paper.current?.getScreenCTM()?.inverse());
    return { x, y };
  }

  function start(event: PointerEvent<SVGSVGElement>) {
    if (points || !event.isPrimary || event.button !== 0) return;
    event.currentTarget.setPointerCapture(event.pointerId);
    setPoints([place(event)]);
  }
  function draw(event: PointerEvent<SVGSVGElement>) {
    if (!points || !event.isPrimary) return;
    // Screens report the hand more often than the page is drawn. These are the points in between.
    const events = event.nativeEvent.getCoalescedEvents?.() ?? [];
    const places = (events.length ? events : [event]).map(place);
    setPoints((now) => now && places.reduce(addPoint, now));
  }
  function stop(event: PointerEvent<SVGSVGElement>) {
    if (!points || !event.isPrimary) return;
    // The line runs a little behind, so it catches up with the hand at the end.
    const last = place(event);
    const all = event.type === "pointerup" ? [last, last, last].reduce(addPoint, points) : points;
    const drawn = toPath(all);
    const shape = neat ? toShape(all) : undefined;
    setPoints(undefined);
    setMessage("");
    save([...lines, shape ? { color, path: shape, drawn } : { color, path: drawn }]);
  }

  function undo() {
    const last = lines.at(-1);
    if (!last) return;
    save(last.drawn ? [...lines.slice(0, -1), { color: last.color, path: last.drawn }] : lines.slice(0, -1));
    setMessage(last.drawn ? "The line is back as you drew it." : "Last line removed.");
  }

  function pressKey(event: KeyboardEvent<HTMLDivElement>) {
    onKeyDown?.(event);
    if (event.key.toLowerCase() !== "z" || !(event.metaKey || event.ctrlKey) || event.shiftKey) return;
    event.preventDefault();
    undo();
  }

  const isEmpty = lines.length === 0 && !points;
  return (
    <div data-slot="drawing-pad" className={cn("@container w-full overflow-clip rounded-2xl border border-transparent bg-card shadow-(--shadow-box) text-sm", className)} onKeyDown={pressKey} {...props}>
      <div className="relative">
        <svg
          ref={paper}
          role="img"
          aria-label={isEmpty ? "Empty drawing" : `Drawing, ${lines.length} ${lines.length === 1 ? "line" : "lines"}`}
          // Drawing puts the focus here, so Ctrl + Z works right after it.
          tabIndex={-1}
          viewBox="0 0 800 500"
          fill="none"
          strokeWidth="5"
          strokeLinecap="round"
          strokeLinejoin="round"
          className="block aspect-[8/5] w-full cursor-crosshair touch-none outline-none select-none"
          onPointerDown={start}
          onPointerMove={draw}
          onPointerUp={stop}
          onPointerCancel={stop}
        >
          {lines.map((line, index) => (
            <path
              key={`${index} ${line.drawn ? "neat" : ""}`}
              d={line.path}
              className={cn(colors[line.color].stroke, line.drawn && "origin-center transition-[opacity,scale] duration-250 ease-out [transform-box:fill-box] starting:scale-105 starting:opacity-0 motion-reduce:transition-none")}
            />
          ))}
          {points && <path d={toPath(points)} className={colors[color].stroke} />}
        </svg>
        {isEmpty && <p className="pointer-events-none absolute inset-0 grid place-items-center text-muted-foreground">{placeholder}</p>}
      </div>
      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 border-t p-2 @md:px-3">
        <RadioGroup<DrawingColor> aria-label="Color" value={color} onValueChange={setColor} className="flex">
          {(Object.keys(colors) as DrawingColor[]).map((name) => (
            <Radio.Root
              key={name}
              value={name}
              aria-label={colors[name].label}
              className="group grid size-9 cursor-pointer place-items-center rounded-full outline-ring focus-visible:outline-2 focus-visible:-outline-offset-2"
            >
              <span
                className={cn(
                  "size-5 rounded-full ring-2 ring-transparent ring-offset-2 ring-offset-card transition-[box-shadow,scale] duration-150 group-hover:scale-110 group-data-checked:ring-foreground motion-reduce:transition-none",
                  colors[name].dot,
                )}
              />
            </Radio.Root>
          ))}
        </RadioGroup>
        <div className="flex items-center gap-2.5 ps-2 @max-md:order-1 @max-md:h-9 @max-md:w-full">
          <Switch id={id} checked={neat} onCheckedChange={setNeat} />
          <label htmlFor={id} className="cursor-pointer select-none">
            Neat shapes
          </label>
        </div>
        <div className="ms-auto flex">
          <ToolButton label="Undo" path="M9 14 4 9l5-5M4 9h10.5a5.5 5.5 0 0 1 0 11H11" disabled={isEmpty} onClick={undo} />
          <ToolButton
            label="Clear"
            path="M4 7h16M10 11v6M14 11v6M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12M9 7V4h6v3"
            disabled={isEmpty}
            onClick={() => {
              save([]);
              setMessage("Drawing cleared.");
            }}
          />
        </div>
      </div>
      <p role="status" className="sr-only">
        {message}
      </p>
    </div>
  );
}

function ToolButton({ label, path, ...props }: { label: string; path: string; disabled: boolean; onClick: () => void }) {
  return (
    // It keeps the focus when the last line is gone, so people do not lose their place.
    <Button variant="ghost" size="icon" aria-label={label} title={label} focusableWhenDisabled className="text-muted-foreground" {...props}>
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
        <path d={path} />
      </svg>
    </Button>
  );
}

/** The drawing as SVG text, in the colors of the page right now. Call it in the browser. */
export function drawingToSvg(lines: DrawingLine[]) {
  const look = getComputedStyle(document.documentElement);
  const paths = lines.map(({ color, path }) => `<path d="${path}" stroke="${look.getPropertyValue(colors[color].token).trim() || "currentColor"}"/>`);
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 800 500" fill="none" stroke-width="5" stroke-linecap="round" stroke-linejoin="round">${paths.join("")}</svg>`;
}
