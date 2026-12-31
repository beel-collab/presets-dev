"use client";

import { Radio } from "@base-ui/react/radio";
import { RadioGroup } from "@base-ui/react/radio-group";
import { type CSSProperties, type ReactNode, useRef, useState } from "react";
import { cn } from "@/lib/utils";

// Each metal has a shaded, a plain and a bright tone. The same in light and dark, as a real card is.
const looks = {
  steel: "[--dark:#a9adb1] [--plain:#c6c9cc] [--bright:#f1f2f3] text-[#1b1d1f]",
  graphite: "[--dark:#1f2123] [--plain:#313437] [--bright:#565a5e] text-[#f4f4f2]",
  brass: "[--dark:#ab8e54] [--plain:#c5a769] [--bright:#eedcab] text-[#261b06]",
  ink: "[--dark:#0c0d0e] [--plain:#18191b] [--bright:#36383c] text-[#f4f4f2]",
  // Dyed metal, dark enough for white words.
  blue: "[--dark:#1b293e] [--plain:#293d5b] [--bright:#4b658d] text-[#f4f4f2]",
  teal: "[--dark:#133431] [--plain:#1e4a46] [--bright:#3b716b] text-[#f4f4f2]",
  green: "[--dark:#1c3121] [--plain:#2a4831] [--bright:#4a7053] text-[#f4f4f2]",
  purple: "[--dark:#2a203f] [--plain:#3f315b] [--bright:#64528e] text-[#f4f4f2]",
  // Copper, gold and rose gold.
  orange: "[--dark:#49291b] [--plain:#6a3e2a] [--bright:#965f45] text-[#f4f4f2]",
  yellow: "[--dark:#b7954c] [--plain:#d2b26b] [--bright:#f5e5b6] text-[#261b06]",
  pink: "[--dark:#b88f8b] [--plain:#d5b1ad] [--bright:#f5e2df] text-[#2b1513]",
};
const colors = Object.keys(looks) as (keyof typeof looks)[];
const lightMetals = ["steel", "brass", "yellow", "pink"];

// Stretched noise: the fine lines that a brush leaves in metal.
const brush = `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='400' height='250'%3E%3Cfilter id='b'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='.004 .9' numOctaves='2' stitchTiles='stitch'/%3E%3CfeColorMatrix values='0 0 0 0 .5 0 0 0 0 .5 0 0 0 0 .5 1.6 0 0 0 -.45'/%3E%3C/filter%3E%3Crect width='400' height='250' filter='url(%23b)'/%3E%3C/svg%3E")`;

const css = `
[data-slot=credit-card] {
  /* Bands of light, as a window or a lamp leaves them. They move when the card comes to the front. */
  background: linear-gradient(102deg, var(--dark), var(--plain) 14%, var(--bright) 27%, var(--plain) 41%, var(--dark) 58%, var(--plain) 74%, var(--bright) 86%, var(--plain)) 85% 0 / 230% 100% var(--plain);
  transition: translate 400ms cubic-bezier(0.3, 1.2, 0.4, 1), background-position 700ms cubic-bezier(0.16, 1, 0.3, 1);
  /* A cut edge that catches the light above and lies in the shade below. */
  box-shadow: inset 0 1px 0 rgb(255 255 255 / 0.55), inset 0 0 0 1px rgb(255 255 255 / 0.1), inset 0 -1px 0 rgb(0 0 0 / 0.35), 0 -1px 1px rgb(0 0 0 / 0.18), 0 -8px 18px -8px rgb(0 0 0 / 0.38), 0 10px 20px -12px rgb(0 0 0 / 0.35);
  /* The words are cut into the metal. */
  text-shadow: 0 -1px 0 rgb(0 0 0 / 0.55);
}
[data-slot=credit-card][data-light] { text-shadow: 0 1px 0 rgb(255 255 255 / 0.45); }
[data-slot=credit-card][data-checked] { background-position: 12% 0; }
[data-slot=credit-card]::before { content: ""; position: absolute; inset: 0; z-index: -1; background: ${brush} 0 0 / 400px 250px; mix-blend-mode: overlay; opacity: 0.55; }
[data-slot=credit-card-chip] {
  background: linear-gradient(135deg, #f7efd9, #cdb988 38%, #f3e8c8 55%, #b39c66);
  box-shadow: inset 0 0 0 1px rgb(80 60 20 / 0.45), 0 1px 0 rgb(255 255 255 / 0.3), 0 -1px 0 rgb(0 0 0 / 0.25);
}
@media (prefers-reduced-motion: reduce) { [data-slot=credit-card] { transition: none; } }
`;

export interface CreditCard {
  id: string;
  /** What people call it, such as "Everyday card". */
  name: string;
  /** Only the last four digits. Never pass the whole number. */
  last4: string;
  holder?: string;
  /** As it is printed on the card, such as "09/29". */
  expires?: string;
  /** The metal. The first three are plain, the others are dyed. */
  color?: keyof typeof looks;
  /** Your own mark, such as an svg in currentColor. It is cut into the metal, on the right. */
  logo?: ReactNode;
}

export interface CreditCardStackProps extends Omit<RadioGroup.Props<string>, "className" | "children" | "onValueChange"> {
  /** The last one lies in front, unless you choose another one with value or defaultValue. */
  cards: CreditCard[];
  /** The id of the card in front. */
  value?: string;
  defaultValue?: string;
  onValueChange?: (id: string) => void;
  className?: string;
}

/** Payment cards that lie on each other. The one in front is the chosen one. */
export function CreditCardStack({ cards, value: controlled, defaultValue, onValueChange, className, ...props }: CreditCardStackProps) {
  const [inner, setInner] = useState(defaultValue);
  const root = useRef<HTMLDivElement>(null);
  const wanted = controlled ?? inner;
  const front = cards.find(({ id }) => id === wanted) ?? cards.at(-1);
  if (!front) return null;

  const order = [...cards.filter((card) => card !== front), front];
  const step = cards.length > 5 ? 2.75 : 3.5;

  function choose(id: string) {
    setInner(id);
    onValueChange?.(id);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    // Picked up a little on its way over the others.
    root.current?.querySelector(`[data-card="${CSS.escape(id)}"]`)?.animate?.({ scale: [1, 1.05, 1] }, { duration: 420, easing: "ease-in-out" });
  }

  return (
    <RadioGroup<string>
      ref={root}
      data-slot="credit-card-stack"
      aria-label="Payment cards"
      value={front.id}
      onValueChange={choose}
      className={cn("isolate grid w-full max-w-sm", className)}
      style={{ paddingBottom: `${(cards.length - 1) * step}rem` }}
      {...props}
    >
      <style href="credit-card-stack" precedence="default">
        {css}
      </style>
      {cards.map((card, index) => {
        const place = order.indexOf(card);
        const { id, name, last4, holder, expires, logo, color = colors[index % colors.length] } = card;
        return (
          <Radio.Root
            key={id}
            value={id}
            data-slot="credit-card"
            data-card={id}
            data-light={lightMetals.includes(color) || undefined}
            aria-label={`${name}, ending in ${last4}`}
            style={{ "--y": `${place * step}rem`, zIndex: place } as CSSProperties}
            className={cn(
              "relative flex aspect-[1.6] min-w-0 cursor-pointer flex-col overflow-clip rounded-2xl px-5 py-4 text-start select-none [grid-area:1/1]",
              "translate-y-(--y) not-data-checked:not-data-disabled:hover:translate-y-[calc(var(--y)-0.375rem)]",
              "-outline-offset-5 outline-current focus-visible:outline-2 data-checked:cursor-default data-disabled:cursor-not-allowed",
              looks[color],
            )}
          >
            <span className="flex items-center justify-between gap-3 leading-6">
              <span className="truncate font-semibold">{name}</span>
              <span className="shrink-0 tabular-nums">•••• {last4}</span>
            </span>
            <span className="mt-auto flex items-center justify-between">
              <span data-slot="credit-card-chip" className="block w-11 rounded-[7px]">
                <svg viewBox="0 0 44 32" className="block" fill="none" stroke="#5c4715" strokeOpacity="0.6" strokeWidth="1" aria-hidden="true">
                  <path d="M0 11.5h13M0 20.5h13M31 11.5h13M31 20.5h13M17 0v6a4 4 0 0 1-4 4v12a4 4 0 0 1 4 4v6M27 0v6a4 4 0 0 0 4 4v12a4 4 0 0 0-4 4v6" />
                </svg>
              </span>
              {logo && (
                <span aria-hidden="true" className="opacity-80 [&>svg]:size-10">
                  {logo}
                </span>
              )}
            </span>
            <span className="mt-auto flex items-end justify-between gap-3 text-sm">
              <span className="min-w-0 truncate text-base font-medium">{holder}</span>
              {expires && (
                <span className="shrink-0 tabular-nums">
                  Expires <span className="font-semibold">{expires}</span>
                </span>
              )}
            </span>
          </Radio.Root>
        );
      })}
    </RadioGroup>
  );
}
