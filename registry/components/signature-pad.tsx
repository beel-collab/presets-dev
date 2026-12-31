"use client";

import { Field as BaseField } from "@base-ui/react/field";
import { type ComponentProps, type FocusEvent, type KeyboardEvent, type PointerEvent, useEffect, useRef, useState } from "react";
import { Button } from "@/components/presets/button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuItem, DropdownMenuTrigger } from "@/components/presets/dropdown-menu";
import { addPoint, type InkPoint, makeStroke, nameToSvg, readSignature, scriptFont, signatureToPng, type Stroke, strokesToSvg, writingTime, writtenUntil } from "@/components/presets/signature-ink";
import { useFormReset } from "@/components/presets/use-form-reset";
import { cn } from "@/lib/utils";

export { signatureToPng } from "@/components/presets/signature-ink";

export interface SignaturePadProps extends Omit<ComponentProps<"div">, "children" | "defaultValue" | "onChange"> {
  /** A signature this pad made before. People can undo it line by line. */
  defaultValue?: string;
  /** Called after each line, with the signature as SVG text. Null when it is empty. */
  onValueChange?: (svg: string | null) => void;
  /** The form field name. A Field's name works too. The form gets the SVG text. */
  name?: string;
  required?: boolean;
  disabled?: boolean;
  /** Adds a button that writes the signature again, the way it was drawn. */
  replay?: boolean;
  /** Adds a menu that saves it as a PNG or an SVG. The file gets this name, such as "signature-lena-hoff". */
  fileName?: string;
}

/** Sign with a finger, a pen or a mouse, or type a name. */
export function SignaturePad({ defaultValue = "", onValueChange, name, required, disabled = false, replay = false, fileName, className, ref, ...props }: SignaturePadProps) {
  const [saved] = useState(() => readSignature(defaultValue));
  const [strokes, setStrokes] = useState<Stroke[]>(saved.strokes);
  const [line, setLine] = useState<InkPoint[]>();
  const [typing, setTyping] = useState(saved.name !== "");
  const [typed, setTyped] = useState(saved.name);
  // The size of the pad when the first line was drawn. The drawing keeps to it when the pad changes size.
  const [box, setBox] = useState<{ x: number; y: number; width: number; height: number } | undefined>(saved.box);
  const [message, setMessage] = useState("");
  // How much of it is written again, from 0 to 1. Undefined when nothing plays.
  const [part, setPart] = useState<number>();
  const frame = useRef(0);
  useEffect(() => () => cancelAnimationFrame(frame.current), []);

  const ink = useRef<SVGSVGElement>(null);
  const input = useRef<HTMLInputElement>(null);
  const switchButton = useRef<HTMLButtonElement>(null);
  const [svg, setSvg] = useState(defaultValue);
  const root = useFormReset<HTMLDivElement>(ref, () => {
    stopReplay();
    const first = readSignature(defaultValue);
    setStrokes(first.strokes);
    setLine(undefined);
    setTyping(first.name !== "");
    setTyped(first.name);
    setBox(first.box);
    setSvg(defaultValue);
  });
  const empty = typing ? !typed : !strokes.length && !line;

  function stopReplay() {
    cancelAnimationFrame(frame.current);
    setPart(undefined);
  }
  function play() {
    stopReplay();
    const time = writingTime(strokes);
    let from = 0;
    const next = (now: number) => {
      from ||= now;
      if (now - from >= time) return setPart(undefined);
      setPart((now - from) / time);
      frame.current = requestAnimationFrame(next);
    };
    setPart(0);
    frame.current = requestAnimationFrame(next);
  }

  async function download(kind: "png" | "svg") {
    try {
      const file = kind === "svg" ? new Blob([svg], { type: "image/svg+xml" }) : await signatureToPng(svg);
      const link = document.createElement("a");
      link.href = URL.createObjectURL(file);
      link.download = `${fileName}.${kind}`;
      link.click();
      // The download needs the address for a moment.
      setTimeout(() => URL.revokeObjectURL(link.href), 10_000);
      setMessage(`Saved as ${fileName}.${kind}.`);
    } catch {
      setMessage("The file could not be made. Try again.");
    }
  }

  function save(next: string) {
    stopReplay();
    setSvg(next);
    onValueChange?.(next || null);
  }

  /** From the screen to the drawing, also when the drawing is shown smaller or larger. */
  function place(event: { clientX: number; clientY: number; timeStamp: number; pressure: number; pointerType: string }) {
    const matrix = ink.current?.getScreenCTM();
    const point = new DOMPoint(event.clientX, event.clientY).matrixTransform(matrix?.inverse());
    return { x: point.x, y: point.y, time: event.timeStamp, pressure: event.pointerType === "pen" && event.pressure ? event.pressure : undefined };
  }

  function start(event: PointerEvent<SVGSVGElement>) {
    if (disabled || line || !event.isPrimary || event.button !== 0) return;
    stopReplay();
    event.currentTarget.setPointerCapture(event.pointerId);
    if (!strokes.length) setBox({ x: 0, y: 0, width: event.currentTarget.clientWidth, height: event.currentTarget.clientHeight });
    setLine(addPoint([], place(event)));
  }
  function draw(event: PointerEvent<SVGSVGElement>) {
    if (!line || !event.isPrimary) return;
    // Screens report the pen more often than the page is drawn. These are the points in between.
    const native = event.nativeEvent;
    const events = native.getCoalescedEvents?.() ?? [];
    const points = (events.length ? events : [native]).map(place);
    setLine((now) => now && points.reduce(addPoint, now));
  }
  function stop(event: PointerEvent<SVGSVGElement>) {
    if (!line || !event.isPrimary) return;
    // The ink runs a little behind, so it catches up with the finger at the end.
    const last = place(event);
    const points = event.type === "pointerup" ? [last, last, last].reduce(addPoint, line) : line;
    const next = [...strokes, makeStroke(points)];
    setLine(undefined);
    setStrokes(next);
    setMessage("");
    save(strokesToSvg(next));
  }

  function undo() {
    if (!strokes.length) return;
    const next = strokes.slice(0, -1);
    setStrokes(next);
    setMessage(next.length ? "Last line removed." : "Signature cleared.");
    save(strokesToSvg(next));
  }

  function clear() {
    if (typing) setTyped("");
    else setStrokes([]);
    setMessage("Signature cleared.");
    save("");
    input.current?.focus();
  }

  function toggle() {
    setTyping(!typing);
    save(typing ? strokesToSvg(strokes) : nameToSvg(typed));
  }
  // Not at first, since a page must not take the focus by itself.
  const wasTyping = useRef(typing);
  useEffect(() => {
    if (typing && !wasTyping.current) input.current?.focus();
    wasTyping.current = typing;
  }, [typing]);

  function undoWithKeys(event: KeyboardEvent<HTMLDivElement>) {
    props.onKeyDown?.(event);
    if (event.key.toLowerCase() !== "z" || !(event.metaKey || event.ctrlKey) || typing || !strokes.length) return;
    event.preventDefault();
    undo();
  }

  const shown = line ? [...strokes, makeStroke(line)] : part === undefined ? strokes : writtenUntil(strokes, part);

  return (
    <div ref={root} data-slot="signature-pad" className={cn("w-full text-sm", className)} {...props} onKeyDown={undoWithKeys}>
      <BaseField.Control
        name={name}
        disabled={disabled}
        value={svg}
        render={({ ref, id, ...field }) => {
          const { name: formName, value, onChange, onFocus, onBlur, disabled: off, ...aria } = field as ComponentProps<"input">;
          const labels = aria["aria-labelledby"];
          return (
            <div
              className={cn(
                "@container relative h-52 overflow-hidden rounded-lg border border-input bg-background text-card-foreground outline-ring transition-colors has-[input:focus-visible]:outline-2",
                aria["aria-invalid"] && "border-destructive outline-destructive",
                off && "opacity-50",
              )}
            >
              <input
                ref={ref}
                name={formName}
                value={value}
                onChange={onChange}
                required={required}
                disabled={off}
                onFocus={() => (typing ? input : switchButton).current?.focus()}
                tabIndex={-1}
                aria-hidden="true"
                className="pointer-events-none absolute bottom-0 left-4 size-px opacity-0"
              />
              <span aria-hidden="true" className="absolute inset-x-6 bottom-14 h-px bg-foreground/20" />
              <span
                aria-hidden="true"
                className={cn("pointer-events-none absolute inset-x-0 bottom-7 text-center text-xs text-muted-foreground transition-opacity duration-150 motion-reduce:transition-none", !empty && "opacity-0")}
              >
                {typing ? "Type your name" : "Sign here"}
              </span>
              {typing ? (
                <input
                  ref={input}
                  id={id}
                  value={typed}
                  disabled={off}
                  autoComplete="name"
                  spellCheck={false}
                  maxLength={80}
                  aria-labelledby={labels}
                  aria-label={labels ? undefined : "Your name"}
                  aria-describedby={aria["aria-describedby"]}
                  aria-invalid={aria["aria-invalid"]}
                  aria-required={required}
                  onChange={(event) => {
                    setTyped(event.target.value);
                    save(nameToSvg(event.target.value));
                  }}
                  onFocus={(event) => onFocus?.(event)}
                  onBlur={(event) => onBlur?.({ ...event, currentTarget: { value: svg } } as FocusEvent<HTMLInputElement>)}
                  // Long names get smaller, so all of it stays in sight.
                  style={{ fontFamily: scriptFont, fontSize: `clamp(0.75rem, ${180 / Math.max(typed.length, 1)}cqw, 2.5rem)` }}
                  className="absolute inset-x-6 bottom-14 h-20 min-w-0 bg-transparent px-2 pt-6 text-center outline-none"
                />
              ) : (
                <svg
                  ref={ink}
                  id={id}
                  role="img"
                  // Drawing puts focus here, so Ctrl + Z works right after it.
                  tabIndex={-1}
                  aria-labelledby={labels}
                  aria-label={labels ? undefined : "Signature"}
                  viewBox={box && (strokes.length || line) ? `${box.x} ${box.y} ${box.width} ${box.height}` : undefined}
                  className={cn("absolute inset-0 size-full touch-none outline-none overflow-visible fill-current select-none", off ? "cursor-not-allowed" : "cursor-crosshair")}
                  onPointerDown={start}
                  onPointerMove={draw}
                  onPointerUp={stop}
                  onPointerCancel={stop}
                >
                  {shown.map(({ outline, joints }, index) => (
                    <g key={index}>
                      <path d={outline} />
                      <path d={joints} />
                    </g>
                  ))}
                </svg>
              )}
            </div>
          );
        }}
      />
      <div className="@container mt-1.5 flex flex-wrap items-center justify-between gap-x-2">
        <Button
          ref={switchButton}
          variant="link"
          size="sm"
          disabled={disabled}
          className="px-0 text-muted-foreground hover:not-data-disabled:text-foreground"
          onClick={toggle}
        >
          {typing ? "Draw instead" : "Type your name instead"}
        </Button>
        <div className="-mx-2 flex">
          {replay && !typing && <ToolButton label="Replay" path="M8 5.5v13l10.5-6.5z" disabled={disabled || empty} onClick={play} className="motion-reduce:hidden" />}
          {!typing && <ToolButton label="Undo" path="M9 14 4 9l5-5M4 9h10.5a5.5 5.5 0 0 1 0 11H11" disabled={disabled || empty} onClick={undo} />}
          <ToolButton label="Clear" path="M18 6 6 18M6 6l12 12" disabled={disabled || empty} onClick={clear} />
          {fileName && (
            <DropdownMenu>
              <DropdownMenuTrigger disabled={disabled || empty} render={<Button variant="ghost" size="sm" className={tool} />}>
                <Icon path="M12 4v11m0 0-4.5-4.5M12 15l4.5-4.5M5 20h14" />
                Save
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end">
                <DropdownMenuItem onClick={() => download("png")}>PNG, a picture for documents</DropdownMenuItem>
                <DropdownMenuItem onClick={() => download("svg")}>SVG, sharp at any size</DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          )}
        </div>
      </div>
      <p role="status" className="sr-only">
        {message}
      </p>
    </div>
  );
}

const tool = "gap-1.5 px-2 text-muted-foreground";

function Icon({ path }: { path: string }) {
  return (
    <svg className="size-3.5" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={path} />
    </svg>
  );
}

function ToolButton({ label, path, className, ...props }: { label: string; path: string; disabled: boolean; onClick: () => void; className?: string }) {
  return (
    // It keeps the focus when the last line is gone, so people do not lose their place.
    <Button variant="ghost" size="sm" focusableWhenDisabled className={cn(tool, className)} {...props}>
      <Icon path={path} />
      {label}
    </Button>
  );
}
