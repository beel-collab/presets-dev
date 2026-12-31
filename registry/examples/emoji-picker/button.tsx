"use client";

import { useRef, useState } from "react";
import { Button } from "@/components/presets/button";
import { EmojiPicker } from "@/components/presets/emoji-picker";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/presets/popover";

export default function EmojiPickerButton() {
  const input = useRef<HTMLInputElement>(null);
  const [text, setText] = useState("The new dashboard is live");
  const [open, setOpen] = useState(false);
  // Before anyone was in the field, the emoji goes to the end.
  const caret = useRef([text.length, text.length]);

  return (
    <div className="flex w-full max-w-sm items-center gap-1 rounded-lg border border-input bg-background p-1 ps-3 outline-ring has-[input:focus-visible]:outline-2">
      <input
        ref={input}
        aria-label="Message with a button"
        value={text}
        onChange={(event) => setText(event.target.value)}
        onSelect={({ currentTarget }) => {
          caret.current = [currentTarget.selectionStart ?? text.length, currentTarget.selectionEnd ?? text.length];
        }}
        className="h-9 min-w-0 flex-1 bg-transparent text-base outline-none sm:text-sm"
      />
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger render={<Button variant="ghost" size="icon" aria-label="Add emoji" />}>
          <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" aria-hidden="true">
            <path d="M12 21a9 9 0 1 0 0-18 9 9 0 0 0 0 18ZM8.5 14.5a4.5 4.5 0 0 0 7 0M9 9.5h.01M15 9.5h.01" />
          </svg>
        </PopoverTrigger>
        <PopoverContent align="end" className="w-auto overflow-hidden p-0" initialFocus={false} finalFocus={input}>
          <EmojiPicker
            autoFocus
            onPick={({ emoji }) => {
              const [start, end] = caret.current;
              setText(text.slice(0, start) + emoji + text.slice(end));
              setOpen(false);
              // The cursor goes on right after the emoji.
              requestAnimationFrame(() => input.current?.setSelectionRange(start + emoji.length, start + emoji.length));
            }}
          />
        </PopoverContent>
      </Popover>
    </div>
  );
}
