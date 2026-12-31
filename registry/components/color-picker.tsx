"use client";

import { Field } from "@base-ui/react/field";
import { Input as BaseInput } from "@base-ui/react/input";
import { Slider } from "@base-ui/react/slider";
import { type ComponentProps, type CSSProperties, type KeyboardEvent, type PointerEvent, type ReactNode, type Ref, useId, useRef, useState, useSyncExternalStore } from "react";
import { Button } from "@/components/presets/button";
import { ColorPickerCode } from "@/components/presets/color-picker-code";
import { type Color, getContrast, getReadableEdges, makeReadable, READABLE, readColor, toHex, writeColor } from "@/components/presets/color-picker-math";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/presets/popover";
import { useFormReset } from "@/components/presets/use-form-reset";
import { cn } from "@/lib/utils";

export interface ColorPanelProps {
  className?: string;
  /** A hex color, such as "#2f6fed" or "#2f6fed80". It reads rgb(), hsl() and oklch() too. */
  value?: string;
  defaultValue?: string;
  /** Called on every change with a hex color. */
  onValueChange?: (value: string) => void;
  /** false leaves out the opacity. */
  opacity?: boolean;
  /** The color behind the text. Shows if the picked color can be read on it. */
  background?: string;
  /** Colors to choose from with one press. */
  swatches?: string[];
  /** Lets people save and remove swatches. */
  onSwatchesChange?: (swatches: string[]) => void;
}

const BLACK: Color = { h: 0, s: 0, v: 0, a: 1 };
const percent = (part: number) => `${Math.round(part * 100)}%`;

/** Keeps the hue while the color is gray or black, which a hex color cannot do. */
function useColor(value: string | undefined, defaultValue: string, onValueChange?: (value: string) => void) {
  const [own, setOwn] = useState(() => readColor(value ?? defaultValue) ?? BLACK);
  const given = value === undefined ? null : readColor(value);
  const color = given && toHex(given) !== toHex(own) ? given : own;
  function setColor(next: Color) {
    setOwn(next);
    if (toHex(next) !== toHex(color)) onValueChange?.(toHex(next));
  }
  return [color, setColor, () => setOwn(readColor(defaultValue) ?? BLACK)] as const;
}

export interface ColorPickerProps extends ColorPanelProps, Omit<BaseInput.Props, keyof ColorPanelProps | "render" | "type" | "color"> {}

/** A button with the color, which opens the panel. */
export function ColorPicker({ className, value, defaultValue = "#000000", onValueChange, opacity, background, swatches, onSwatchesChange, ref, ...props }: ColorPickerProps) {
  const [color, setColor, reset] = useColor(value, defaultValue, onValueChange);
  const input = useFormReset<HTMLElement>(ref, reset);
  const hex = toHex(color);
  return (
    <Popover>
      <BaseInput {...props} ref={input} value={hex} onValueChange={(next) => setColor(readColor(next) ?? color)} render={(field) => <Trigger {...field} color={color} className={className} />} />
      <PopoverContent align="start" className="w-68 max-w-(--available-width) p-3" aria-label="Pick a color">
        <Panel color={color} setColor={setColor} opacity={opacity} background={background} swatches={swatches} onSwatchesChange={onSwatchesChange} />
      </PopoverContent>
    </Popover>
  );
}

/** The panel on its own, for a page where picking a color is the main thing. */
export function ColorPanel({ className, value, defaultValue = "#000000", onValueChange, ...props }: ColorPanelProps) {
  const [color, setColor] = useColor(value, defaultValue, onValueChange);
  return (
    <div data-slot="color-panel" className={cn("w-62", className)}>
      <Panel color={color} setColor={setColor} {...props} />
    </div>
  );
}

/** The button people press, and a second input that holds the color for the form. */
function Trigger({ color, className, ref, name, value, onChange, required, ...props }: Omit<ComponentProps<"input">, "color"> & { color: Color }) {
  const button = useRef<HTMLButtonElement>(null);
  const valueId = useId();
  const { id, disabled, "aria-label": label, "aria-labelledby": labelledBy, "aria-describedby": describedBy, "aria-invalid": invalid } = props;
  return (
    <span className={cn("relative block w-full", className)}>
      <PopoverTrigger
        ref={button}
        id={id}
        disabled={disabled}
        aria-label={labelledBy ? undefined : `${label ?? "Color"}, ${value}`}
        aria-labelledby={labelledBy && `${labelledBy} ${valueId}`}
        aria-describedby={describedBy}
        data-slot="color-picker"
        className={cn(
          "flex h-(--control) [--control:2rem] pointer-coarse:[--control:2.25rem] w-full cursor-pointer items-center gap-2.5 rounded-md border border-input bg-background px-2 text-sm transition-colors outline-ring enabled:hover:border-ring/30 focus-visible:outline-2 focus-visible:-outline-offset-1 data-popup-open:border-ring/30",
          "disabled:cursor-not-allowed disabled:opacity-50",
          invalid && "border-destructive outline-destructive",
        )}
      >
        <Paint color={toHex(color)} className={cn("size-5 rounded-sm", edge)} />
        <span id={valueId} className="flex flex-1 items-center justify-between gap-2">
          <span className="font-mono text-xs">{writeColor({ ...color, a: 1 }, "hex")}</span>{" "}
          {color.a < 1 && <span className="text-muted-foreground tabular-nums">{percent(color.a)}</span>}
        </span>
      </PopoverTrigger>
      <input
        ref={ref}
        name={name}
        value={value}
        onChange={onChange}
        required={required}
        disabled={disabled}
        onFocus={() => button.current?.focus()}
        tabIndex={-1}
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-0 size-px opacity-0"
      />
    </span>
  );
}

/** A thin line, so a color like the page behind it can still be seen. */
const edge = "shadow-[inset_0_0_0_1px_color-mix(in_oklab,var(--foreground)_30%,transparent)]";

interface PanelProps extends Omit<ColorPanelProps, "className" | "value" | "defaultValue" | "onValueChange"> {
  color: Color;
  setColor: (color: Color) => void;
}

function Panel({ color, setColor, opacity = true, background, swatches = [], onSwatchesChange }: PanelProps) {
  const contrastId = useId();
  const area = useRef<HTMLDivElement>(null);
  const behind = background ? readColor(background) : null;
  const solid = toHex({ ...color, a: 1 });
  const current = toHex(color);
  const saved = swatches.find((swatch) => toHex(readColor(swatch) ?? BLACK) === current);
  const hasDropper = useSyncExternalStore(
    () => () => {},
    () => "EyeDropper" in window,
    () => false,
  );

  async function pickFromScreen() {
    const { EyeDropper } = window as unknown as { EyeDropper: new () => { open: () => Promise<{ sRGBHex: string }> } };
    // Escape closes the dropper with an error, which means nothing was picked.
    const picked = await new EyeDropper().open().catch(() => null);
    const next = picked && readColor(picked.sRGBHex);
    if (next) setColor(next);
  }

  return (
    <div className="grid gap-3">
      <Area ref={area} color={color} setColor={setColor} background={behind} describedBy={behind ? contrastId : undefined} />
      <div className="flex items-center gap-3">
        <div className="grid flex-1 gap-1">
          <Channel
            label="Hue"
            value={Math.round(color.h)}
            max={360}
            unit="degree"
            onChange={(h) => setColor({ ...color, h })}
            track="linear-gradient(to right, #f00, #ff0, #0f0, #0ff, #00f, #f0f, #f00)"
            knob={toHex({ h: color.h, s: 1, v: 1, a: 1 })}
          />
          {opacity && (
            <Channel label="Opacity" value={Math.round(color.a * 100)} max={100} unit="percent" onChange={(a) => setColor({ ...color, a: a / 100 })} track={`linear-gradient(to right, transparent, ${solid})`} knob={current} />
          )}
        </div>
        {hasDropper && (
          <Button variant="secondary" size="icon" aria-label="Pick a color from the screen" onClick={pickFromScreen}>
            <Icon path="m12 8 4 4M14 6l2.5-2.5a2.1 2.1 0 0 1 3 0l1 1a2.1 2.1 0 0 1 0 3L18 10M13 9l-8.5 8.5V20H7l8.5-8.5" />
          </Button>
        )}
      </div>
      <ColorPickerCode color={color} setColor={setColor} opacity={opacity} />
      {(swatches.length > 0 || onSwatchesChange) && (
        <div role="group" aria-label="Saved colors" className="flex flex-wrap gap-1.5 pointer-coarse:gap-2.5">
          {swatches.map((swatch) => (
            <button
              key={swatch}
              type="button"
              aria-label={swatch}
              aria-pressed={swatch === saved}
              onClick={() => setColor(readColor(swatch) ?? color)}
              className="relative size-6 cursor-pointer pointer-coarse:before:absolute pointer-coarse:before:-inset-1.5 rounded-(--radius-button) outline-ring transition-[scale,opacity] duration-150 hover:scale-110 focus-visible:outline-2 focus-visible:outline-offset-2 motion-reduce:transition-none starting:scale-50 starting:opacity-0"
            >
              <Paint color={swatch} className={cn("size-full rounded-sm", edge)} />
              {swatch === saved && <span className="absolute -inset-0.5 rounded-(--radius-button) border-2 border-foreground" />}
            </button>
          ))}
          {onSwatchesChange && (
            <button
              type="button"
              onClick={() => onSwatchesChange(saved ? swatches.filter((swatch) => swatch !== saved) : [...swatches, current])}
              className="relative ms-auto h-6 cursor-pointer pointer-coarse:before:absolute pointer-coarse:before:-inset-2.5 rounded-(--radius-button) bg-secondary px-2.5 text-xs font-medium text-secondary-foreground outline-ring transition-colors hover:bg-[color-mix(in_oklab,var(--secondary)_88%,var(--foreground))] focus-visible:outline-2 focus-visible:outline-offset-2"
            >
              {saved ? "Remove color" : "Save color"}
            </button>
          )}
        </div>
      )}
      {behind && (
        <Contrast
          id={contrastId}
          color={readColor(current) ?? color}
          background={behind}
          onFix={() => {
            setColor(makeReadable(color, behind));
            // The button goes away, so focus moves to the area.
            area.current?.focus();
          }}
        />
      )}
    </div>
  );
}

interface AreaProps extends Pick<PanelProps, "color" | "setColor"> {
  ref: Ref<HTMLDivElement>;
  background: Color | null;
  describedBy?: string;
}

/** Saturation from left to right, brightness from bottom to top. */
function Area({ ref, color, setColor, background, describedBy }: AreaProps) {
  const [isHeld, setIsHeld] = useState(false);

  function follow(event: PointerEvent<HTMLDivElement>) {
    const box = event.currentTarget.getBoundingClientRect();
    const at = (part: number) => Math.min(Math.max(part, 0), 1);
    setColor({ ...color, s: at((event.clientX - box.left) / box.width), v: 1 - at((event.clientY - box.top) / box.height) });
  }
  function move(event: KeyboardEvent) {
    const size = event.shiftKey ? 0.1 : 0.01;
    const change = { ArrowRight: [size, 0], ArrowLeft: [-size, 0], ArrowUp: [0, size], ArrowDown: [0, -size], End: [1, 0], Home: [-1, 0], PageUp: [0, 0.1], PageDown: [0, -0.1] }[event.key];
    if (!change) return;
    event.preventDefault();
    const [s, v] = [color.s + change[0], color.v + change[1]].map((part) => Math.min(Math.max(Math.round(part * 100) / 100, 0), 1));
    setColor({ ...color, s, v });
  }

  // On one side of these lines, text in the color can be read on the background.
  const lines = background ? [0, 1].map((side) => {
    const points = Array.from({ length: 41 }, (_, index) => ({ s: index / 40, v: getReadableEdges(color.h, index / 40, background)[side] }));
    return points.flatMap(({ s, v }) => (v === null ? [] : `${s * 100},${(1 - v) * 100}`)).join(" ");
  }) : [];

  return (
    <div
      ref={ref}
      role="slider"
      tabIndex={0}
      aria-label="Saturation and brightness"
      aria-valuenow={Math.round(color.s * 100)}
      aria-valuetext={`Saturation ${percent(color.s)}, brightness ${percent(color.v)}`}
      aria-describedby={describedBy}
      onKeyDown={move}
      onPointerDown={(event) => {
        if (event.button !== 0) return;
        event.currentTarget.setPointerCapture(event.pointerId);
        setIsHeld(true);
        follow(event);
      }}
      onPointerMove={(event) => isHeld && follow(event)}
      onLostPointerCapture={() => setIsHeld(false)}
      className="relative h-40 cursor-crosshair touch-none rounded-md outline-ring select-none focus-visible:outline-2 focus-visible:outline-offset-2"
      style={{ background: `linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, hsl(${color.h} 100% 50%))` }}
    >
      <svg viewBox="0 0 100 100" preserveAspectRatio="none" fill="none" aria-hidden="true" className="absolute inset-0 size-full">
        {lines.map((points, side) => (
          <g key={side} vectorEffect="non-scaling-stroke">
            <polyline points={points} vectorEffect="non-scaling-stroke" stroke="#000" strokeOpacity="0.35" strokeWidth="3" />
            <polyline points={points} vectorEffect="non-scaling-stroke" stroke="#fff" strokeWidth="1.25" />
          </g>
        ))}
      </svg>
      {lines.some(Boolean) && (
        // It is always dark down here. Black and grays are picked at the start, so the words are at the end.
        <span aria-hidden="true" className="pointer-events-none absolute end-2.5 bottom-2 text-xs text-white/80">
          Readable {lines.every(Boolean) ? "outside the lines" : lines[1] ? "below the line" : "above the line"}
        </span>
      )}
      <span
        className={cn(
          "absolute size-4 -translate-1/2 rounded-full border-2 border-white shadow-[0_0_0_1px_rgb(0_0_0/0.35),0_1px_3px_rgb(0_0_0/0.4)] transition-[scale] duration-150 motion-reduce:transition-none",
          // Bigger while it is held, so the color shows around a finger.
          isHeld && "scale-150",
        )}
        style={{ left: `${color.s * 100}%`, top: `${(1 - color.v) * 100}%`, background: toHex({ ...color, a: 1 }) }}
      />
    </div>
  );
}

interface ChannelProps {
  label: string;
  value: number;
  max: number;
  unit: string;
  onChange: (value: number) => void;
  /** The CSS gradient of the track. */
  track: string;
  knob: string;
}

function Channel({ label, value, max, unit, onChange, track, knob }: ChannelProps) {
  return (
    // A field of its own, so it does not take the label of the field around the picker.
    <Field.Root>
      <Slider.Root value={value} max={max} onValueChange={onChange} format={{ style: "unit", unit, unitDisplay: "long" }} locale="en-US">
        <Slider.Control className="flex cursor-pointer touch-none px-2 py-1.5 select-none pointer-coarse:py-3">
          <Slider.Track className="h-3 w-full">
            <span className="absolute inset-y-0 -inset-x-2 overflow-hidden rounded-full">
              <Paint color={track} className="size-full" />
            </span>
            <Slider.Thumb
              aria-label={label}
              className="size-4 rounded-full border-2 border-white shadow-[0_0_0_1px_rgb(0_0_0/0.35),0_1px_3px_rgb(0_0_0/0.4)] outline-ring after:absolute after:-inset-1.5 has-focus-visible:outline-2 has-focus-visible:outline-offset-2"
              style={{ background: knob }}
            />
          </Slider.Track>
        </Slider.Control>
      </Slider.Root>
    </Field.Root>
  );
}

function Contrast({ id, color, background, onFix }: { id: string; color: Color; background: Color; onFix: () => void }) {
  const contrast = getContrast(color, background);
  const words =
    contrast >= 7 ? "Easy to read, even when small." : contrast >= READABLE ? "Readable as normal text." : contrast >= 3 ? "Only readable as large text." : "Too close to the background.";
  return (
    <div className="flex min-h-9 items-center gap-2.5 border-t pt-3">
      <span aria-hidden="true" className="grid size-8 shrink-0 place-items-center rounded-md border text-sm font-medium" style={{ background: toHex(background), color: toHex(color) }}>
        Aa
      </span>
      <p id={id} className="flex-1 text-xs text-pretty">
        {words} <span className="whitespace-nowrap text-muted-foreground tabular-nums">Contrast {(Math.floor(contrast * 10) / 10).toFixed(1)}</span>
      </p>
      {contrast < READABLE && color.a === 1 && (
        <Button variant="secondary" size="sm" className="h-7 px-2" onClick={onFix}>
          Fix
        </Button>
      )}
    </div>
  );
}

/** A color or a gradient on a checkered ground, so see-through colors look see-through. */
function Paint({ color, className }: { color: string; className?: string }) {
  const layer = color.startsWith("linear") ? color : `linear-gradient(${color}, ${color})`;
  const style: CSSProperties = { background: `${layer}, repeating-conic-gradient(#c4c4c4 0 25%, #fff 0 50%) 0 0 / 8px 8px` };
  return <span aria-hidden="true" className={cn("block shrink-0 shadow-[inset_0_0_0_1px_rgb(128_128_128/0.35)]", className)} style={style} />;
}

function Icon({ path, className }: { path: string; className?: string }): ReactNode {
  return (
    <svg className={cn("size-4", className)} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
      <path d={path} />
    </svg>
  );
}
