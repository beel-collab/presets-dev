"use client";

import { useState } from "react";
import { Button } from "@/components/presets/button";
import { MentionInput, type MentionLists, type MentionValue } from "@/components/presets/mention-input";
import { MentionText } from "@/components/presets/mention-input-text";
import { noMentions, trimMentions } from "@/components/presets/mention-input-value";

const lists: MentionLists = {
  "@": {
    label: "People",
    items: [
      { id: "paige", name: "Paige Nash", description: "Product" },
      { id: "owen", name: "Owen Adams", description: "Platform" },
      { id: "you", name: "Lena Hoff", description: "You" },
    ],
  },
  "/": {
    label: "Commands",
    onlyAtStart: true,
    items: [
      { id: "late", name: "late", description: "Say that you are late" },
      { id: "swap", name: "swap", description: "Ask to swap an on-call week" },
    ],
  },
};
const first: MentionValue = { text: "@Lena Hoff can you take over the release from @Owen Adams?", mentions: [{ sign: "@", id: "you", name: "Lena Hoff", start: 0 }, { sign: "@", id: "owen", name: "Owen Adams", start: 46 }] };

export default function MentionInputEnter() {
  const [sent, setSent] = useState([first]);
  const [message, setMessage] = useState(noMentions);

  return (
    <div className="flex w-full max-w-md flex-col gap-3 text-sm leading-6">
      <ul className="flex max-h-52 flex-col items-start gap-2 overflow-y-auto">
        {sent.map((one, index) => (
          <li key={index} className={index ? "self-end rounded-xl bg-chosen/50 px-3.5 py-2" : "rounded-xl bg-muted px-3.5 py-2"}>
            <MentionText value={one} me="you" />
          </li>
        ))}
      </ul>
      <form
        className="flex items-end gap-2"
        onSubmit={(event) => {
          event.preventDefault();
          if (!message.text.trim()) return;
          setSent([...sent, trimMentions(message)]);
          setMessage(noMentions);
        }}
      >
        <MentionInput enterSends side="top" aria-label="Message" placeholder="Write to the team" lists={lists} value={message} onValueChange={setMessage} className="min-h-9" />
        <Button type="submit" className="h-9 pointer-coarse:h-10">
          Send
        </Button>
      </form>
    </div>
  );
}
