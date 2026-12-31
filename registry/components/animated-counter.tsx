"use client";

import { type ComponentProps, type CSSProperties, useState } from "react";
import { cn } from "@/lib/utils";

export interface AnimatedCounterProps extends Omit<ComponentProps<"span">, "children"> {
  value: number;
  /** How to write the number, with the options of Intl.NumberFormat. */
  format?: Intl.NumberFormatOptions;
  locale?: string;
}

interface Piece {
  /** The place in the number, such as "tens". A digit keeps its place when the number gets longer. */
  key: string;
  text: string;
  /** The turn of the wheel. It keeps counting past 9, so 9 goes on to 0 instead of rolling all the way back. */
  turn?: number;
  digits?: string[];
  gone?: boolean;
}

interface Shown {
  value: number;
  text: string;
  pieces: Piece[];
}

const isRightToLeft = (locale: string) => /^(ar|he|fa|ur|ps|ckb|yi|sd|ug|dv)\b/i.test(locale);

function read(value: number, locale: string, format: Intl.NumberFormatOptions | undefined, before?: Shown): Shown {
  const writer = new Intl.NumberFormat(locale, format);
  const parts = writer.formatToParts(value);
  // Not every language writes 0 to 9 with the same signs.
  const plain = new Intl.NumberFormat(locale, { numberingSystem: writer.resolvedOptions().numberingSystem, useGrouping: false });
  const digits = Array.from({ length: 10 }, (_, digit) => plain.format(digit));
  const direction = before && Math.abs(value) < Math.abs(before.value) ? -1 : 1;
  const old = new Map(before?.pieces.map((piece) => [piece.key, piece]));

  let place = parts.reduce((sum, { type, value: text }) => sum + (type === "integer" ? [...text].length : 0), 0);
  let decimals = 0;
  const pieces: Piece[] = parts.flatMap(({ type, value: text }, index) => {
    if (type !== "integer" && type !== "fraction") {
      // Separators are known by the digits after them, and other signs by where they are.
      const side = index < parts.findIndex((part) => part.type === "integer") ? "before" : "after";
      return [{ key: type === "group" ? `group ${place}` : `${type} ${side}`, text }];
    }
    return [...text].map((sign) => {
      const key = type === "integer" ? `digit ${--place}` : `decimal ${++decimals}`;
      const digit = Math.max(digits.indexOf(sign), 0);
      const last = old.get(key)?.turn ?? 0;
      const step = (((digit - last) * direction) % 10 + 10) % 10;
      return { key, text: sign, digits, turn: before ? last + step * direction : digit };
    });
  });

  // Pieces that are not needed anymore stay for one more round, so they can close.
  const keys = new Set(pieces.map(({ key }) => key));
  before?.pieces.forEach((piece, index, all) => {
    if (keys.has(piece.key) || piece.gone) return;
    const next = all.slice(index + 1).find(({ key }) => keys.has(key));
    pieces.splice(next ? pieces.findIndex(({ key }) => key === next.key) : pieces.length, 0, { ...piece, gone: true });
  });
  return { value, text: writer.format(value), pieces };
}

const css = `
@property --counter-turn { syntax: "<number>"; inherits: true; initial-value: 0; }
.counter-piece { display: inline-grid; grid-template-columns: 1fr; transition: grid-template-columns 400ms cubic-bezier(0.16, 1, 0.3, 1), opacity 250ms; }
.counter-piece[data-gone] { grid-template-columns: 0fr; opacity: 0; }
.counter-wheel { display: none; }
@supports (translate: 0 calc(mod(3, 2) * 1px)) {
  .counter-digit { color: transparent; -webkit-text-fill-color: transparent; }
  .counter-wheel { display: block; transition: --counter-turn 700ms cubic-bezier(0.16, 1, 0.3, 1); }
  .counter-wheel > span { translate: 0 calc((mod(var(--sign) - var(--counter-turn) + 5, 10) - 5) * 100%); }
}
@starting-style { .counter-piece[data-new] { grid-template-columns: 0fr; opacity: 0; } .counter-piece[data-new] .counter-wheel { --counter-turn: 0; } }
@media (prefers-reduced-motion: reduce) { .counter-piece, .counter-wheel { transition: none; } }
`;

export function AnimatedCounter({ value, format, locale = "en-US", className, ...props }: AnimatedCounterProps) {
  const [shown, setShown] = useState(() => read(value, locale, format));
  const [first] = useState(() => new Set(shown.pieces.map(({ key }) => key)));
  // NaN is not equal to itself, so === would never settle.
  if (!Object.is(shown.value, value) || shown.text !== new Intl.NumberFormat(locale, format).format(value)) setShown(read(value, locale, format, shown));

  const { pieces } = shown;
  const isNumber = ({ key }: Piece) => /^(digit|decimal|group|minusSign|plusSign)/.test(key);
  const from = pieces.findIndex(isNumber);
  const to = pieces.findLastIndex(isNumber) + 1;
  const show = (list: Piece[]) => list.map((piece) => <Part key={piece.key} piece={piece} isNew={!first.has(piece.key)} />);

  return (
    <span data-slot="animated-counter" className={cn("relative inline-flex whitespace-pre tabular-nums", className)} {...props}>
      <style href="animated-counter" precedence="default">
        {css}
      </style>
      {/* Screen readers, search and copy get the number as one piece of text. */}
      <span className="sr-only">{shown.text}</span>
      <span aria-hidden="true" dir={isRightToLeft(locale) ? "rtl" : "ltr"} className="inline-flex select-none">
        {show(pieces.slice(0, Math.max(from, 0)))}
        {/* Digits go from left to right in every language. */}
        <span dir="ltr" className="inline-flex">
          {show(pieces.slice(Math.max(from, 0), to))}
        </span>
        {show(pieces.slice(to))}
      </span>
    </span>
  );
}

function Part({ piece: { text, turn, digits, gone }, isNew }: { piece: Piece; isNew: boolean }) {
  return (
    <span className="counter-piece" data-gone={gone || undefined} data-new={isNew || undefined}>
      <span className={cn("relative min-w-0", (gone || isNew) && "overflow-x-clip")}>
        {digits ? (
          <>
            {/* The digit in the text sets the size and the baseline. The wheel turns on top of it. */}
            <span className="counter-digit">{text}</span>
            <span
              className="counter-wheel pointer-events-none absolute inset-0 [mask-image:linear-gradient(transparent,#000_18%,#000_82%,transparent)]"
              style={{ "--counter-turn": turn } as CSSProperties}
            >
              {digits.map((sign, index) => (
                <span key={sign} className="absolute inset-0 text-center" style={{ "--sign": index } as CSSProperties}>
                  {sign}
                </span>
              ))}
            </span>
          </>
        ) : (
          text
        )}
      </span>
    </span>
  );
}
