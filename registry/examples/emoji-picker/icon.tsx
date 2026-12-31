"use client";

import { useState } from "react";
import { Button } from "@/components/presets/button";
import { EmojiPicker } from "@/components/presets/emoji-picker";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/presets/popover";

export default function EmojiPickerIcon() {
  const [icon, setIcon] = useState({ emoji: "🚀", name: "rocket" });
  const [open, setOpen] = useState(false);

  return (
    <div className="flex items-center gap-3">
      <Popover open={open} onOpenChange={setOpen}>
        <PopoverTrigger render={<Button variant="secondary" size="icon" className="size-12 text-2xl" aria-label={`Change icon, now ${icon.name}`} />}>{icon.emoji}</PopoverTrigger>
        <PopoverContent align="start" className="w-auto overflow-hidden p-0" initialFocus={false}>
          <EmojiPicker
            autoFocus
            onPick={(picked) => {
              setIcon(picked);
              setOpen(false);
            }}
          />
        </PopoverContent>
      </Popover>
      <div>
        <p className="font-medium">Release plan</p>
        <p className="text-sm text-muted-foreground">Press the picture to change it.</p>
      </div>
    </div>
  );
}
