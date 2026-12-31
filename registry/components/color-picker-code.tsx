"use client";

import { useState } from "react";
import { type Color, type ColorFormat, readColor, writeColor } from "@/components/presets/color-picker-math";

const formats: { value: ColorFormat; label: string }[] = [
  { value: "hex", label: "Hex" },
  { value: "rgb", label: "RGB" },
  { value: "oklch", label: "OKLCH" },
];

interface ColorPickerCodeProps {
  color: Color;
  setColor: (color: Color) => void;
  opacity: boolean;
}

/** The color as text. It takes any format, and writes the one that is chosen. */
export function ColorPickerCode({ color, setColor, opacity }: ColorPickerCodeProps) {
  const [format, setFormat] = useState<ColorFormat>("hex");
  const [typed, setTyped] = useState<string>();
  const [isWrong, setIsWrong] = useState(false);
  const written = writeColor(color, format);

  function apply(text: string) {
    const next = readColor(text);
    if (next) setColor(opacity ? next : { ...next, a: 1 });
    return next;
  }
  /** The arrow keys change the number next to the caret. */
  function nudge(input: HTMLInputElement, change: number) {
    const caret = input.selectionStart ?? 0;
    const text = typed ?? written;
    const pattern = /^#?[\da-f]+$/i.test(text) ? /[\da-f]{2}/gi : /\d*\.?\d+/g;
    const found = [...text.matchAll(pattern)].find(({ index, 0: part }) => caret <= index + part.length);
    if (!found) return;
    const [part] = found;
    const isHex = pattern.source.startsWith("[");
    const decimals = part.split(".")[1]?.length ?? 0;
    const isSmall = format === "oklch" && !isHex && Number(part) <= 1 && text.indexOf(" ", found.index) > 0;
    const next = isHex
      ? Math.min(Math.max(parseInt(part, 16) + change, 0), 255).toString(16).padStart(2, "0")
      : String(Number(Math.max(Number(part) + change * (isSmall ? 0.01 : 1), 0).toFixed(Math.max(decimals, isSmall ? 2 : 0))));
    const all = text.slice(0, found.index) + next + text.slice(found.index + part.length);
    if (!apply(all)) return;
    setTyped(all);
    requestAnimationFrame(() => input.setSelectionRange(found.index, found.index + next.length));
  }

  return (
    <div className="grid gap-1.5 pointer-coarse:gap-2.5">
      <div role="group" aria-label="Format" className="flex gap-1">
        {formats.map(({ value, label }) => (
          <button
            key={value}
            type="button"
            aria-pressed={format === value}
            onClick={() => {
              setFormat(value);
              setTyped(undefined);
              setIsWrong(false);
            }}
            className="relative h-6 cursor-pointer rounded-(--radius-button) px-1.5 pointer-coarse:h-7 pointer-coarse:min-w-11 pointer-coarse:before:absolute pointer-coarse:before:inset-x-0 pointer-coarse:before:-inset-y-2 text-xs text-muted-foreground outline-ring transition-colors hover:text-foreground focus-visible:outline-2 aria-pressed:bg-accent aria-pressed:text-foreground"
          >
            {label}
          </button>
        ))}
      </div>
      <input
        aria-label="Color code"
        aria-invalid={isWrong || undefined}
        value={typed ?? written}
        spellCheck={false}
        autoComplete="off"
        autoCapitalize="none"
        onChange={(event) => {
          setTyped(event.currentTarget.value);
          setIsWrong(false);
          if ((event.nativeEvent as InputEvent).inputType === "insertFromPaste" && apply(event.currentTarget.value)) setTyped(undefined);
        }}
        onMouseDown={(event) => {
          // Safari drops the selection when the mouse goes up, so the first press only gives the focus.
          if (document.activeElement === event.currentTarget) return;
          event.preventDefault();
          event.currentTarget.focus();
        }}
        onFocus={(event) => event.currentTarget.select()}
        onKeyDown={(event) => {
          const direction = { ArrowUp: 1, ArrowDown: -1 }[event.key];
          if (direction) {
            event.preventDefault();
            nudge(event.currentTarget, direction * (event.shiftKey ? 10 : 1));
          }
          if (event.key === "Enter") {
            event.preventDefault();
            if (apply(typed ?? written)) setTyped(undefined);
            else setIsWrong(true);
          }
          if (event.key === "Escape" && typed !== undefined && typed !== written) {
            event.stopPropagation();
            setTyped(undefined);
            setIsWrong(false);
          }
        }}
        onBlur={() => {
          if (typed !== undefined) apply(typed);
          setTyped(undefined);
          setIsWrong(false);
        }}
        // 16px text on phones stops iOS from zooming in when the input is focused.
        className="h-8 w-full min-w-0 rounded-md border border-input bg-background px-2.5 font-mono text-base outline-ring focus-visible:outline-2 focus-visible:-outline-offset-1 aria-invalid:border-destructive aria-invalid:outline-destructive sm:text-sm"
      />
      <p role="status" className="text-xs text-destructive empty:sr-only">
        {isWrong ? "This is not a color code." : ""}
      </p>
    </div>
  );
}
