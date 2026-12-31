"use client";

import { useState } from "react";
import { EmojiPicker } from "@/components/presets/emoji-picker";
import { Input } from "@/components/presets/input";

export default function EmojiPickerBasic() {
  const [text, setText] = useState("The new dashboard is live 🎉");

  return (
    <div className="flex w-full max-w-88 flex-col gap-2">
      <EmojiPicker
        className="w-full rounded-2xl border border-transparent bg-popover shadow-(--shadow-popup)"
        onPick={({ emoji }) => setText(text + emoji)}
      />
      <Input aria-label="Message" value={text} onChange={(event) => setText(event.target.value)} />
    </div>
  );
}
