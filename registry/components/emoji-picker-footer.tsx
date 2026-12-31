"use client";

import { useRef } from "react";

export const tones = ["", "🏻", "🏼", "🏽", "🏾", "🏿"];
export const toneNames = ["No skin tone", "Light", "Medium light", "Medium", "Medium dark", "Dark"];
/** Adds the skin tone to every person or hand in the emoji. */
export function withTone(emoji: string, tone: string) {
  if (!tone) return emoji;
  let result = "";
  let before = "";
  for (const sign of emoji) {
    const wasPerson = /\p{Emoji_Modifier_Base}/u.test(before);
    if (!(sign === "\ufe0f" && wasPerson)) result += sign;
    // The handshake between two people has no tone of its own.
    if (/\p{Emoji_Modifier_Base}/u.test(sign) && !(sign === "🤝" && before === "\u200d")) result += tone;
    before = sign;
  }
  return result;
}

export interface EmojiFooterProps {
  /** The name of the marked emoji. */
  name?: string;
  shown?: string;
  tone: number;
  isOpen: boolean;
  onOpenChange: (open: boolean) => void;
  onTone: (tone: number) => void;
}

/** Names the marked emoji, and holds the skin tones. */
export function EmojiFooter({ name, shown, tone, isOpen, onOpenChange, onTone }: EmojiFooterProps) {
  const button = useRef<HTMLButtonElement>(null);
  return (
    <div className="flex h-14 shrink-0 items-center gap-2 border-t ps-3 pe-2">
      {isOpen ? (
        <div
          role="group"
          aria-label="Skin tone"
          onKeyDown={(event) => {
            const buttons = [...event.currentTarget.querySelectorAll("button")];
            const move = { ArrowRight: 1, ArrowLeft: -1 }[event.key];
            if (move) buttons[(buttons.indexOf(event.target as HTMLButtonElement) + move + buttons.length) % buttons.length].focus();
            if (event.key !== "Escape") return;
            event.stopPropagation();
            onOpenChange(false);
            requestAnimationFrame(() => button.current?.focus());
          }}
          className="ms-auto flex"
        >
          {tones.map((one, index) => (
            <button
              key={one}
              type="button"
              autoFocus={index === tone}
              aria-label={toneNames[index]}
              aria-pressed={index === tone}
              onClick={() => {
                onTone(index);
                requestAnimationFrame(() => button.current?.focus());
              }}
              className="grid size-8 cursor-pointer place-items-center rounded-(--radius-button) text-xl leading-none outline-ring transition-opacity hover:bg-accent focus-visible:outline-2 focus-visible:-outline-offset-2 aria-pressed:bg-secondary starting:opacity-0"
            >
              {withTone("✋", one)}
            </button>
          ))}
        </div>
      ) : (
        <>
          <span aria-hidden="true" className="flex min-w-0 flex-1 items-center gap-2.5">
            {name ? (
              <>
                <span className="text-3xl leading-none">{shown}</span>
                <span className="truncate font-medium first-letter:uppercase">{name}</span>
              </>
            ) : (
              <span className="text-muted-foreground">Pick one, or type a word</span>
            )}
          </span>
          <button
            ref={button}
            type="button"
            aria-label={`Skin tone: ${toneNames[tone]}`}
            title="Skin tone"
            onClick={() => onOpenChange(true)}
            className="flex h-8 shrink-0 cursor-pointer items-center gap-1 rounded-(--radius-button) bg-muted px-2 text-xl leading-none outline-ring transition-colors hover:bg-secondary focus-visible:outline-2 focus-visible:-outline-offset-2 motion-reduce:transition-none"
          >
            {withTone("✋", tones[tone])}
            <svg viewBox="0 0 24 24" className="size-3.5 text-muted-foreground" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="m6 9 6 6 6-6" />
            </svg>
          </button>
        </>
      )}
    </div>
  );
}
