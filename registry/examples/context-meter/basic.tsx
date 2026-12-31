"use client";

import { useState } from "react";
import { Button } from "@/components/presets/button";
import { ContextMeter } from "@/components/presets/context-meter";

const limit = 200_000;
const start = { files: 24_300, chat: 31_800, news: "Send messages or attach files, and watch it fill." };
const files = [
  { name: "release-4.2.pdf", tokens: 18_400 },
  { name: "error-log.txt", tokens: 27_900 },
  { name: "checkout.tsx", tokens: 6_200 },
];
// How long a question and its answer are. Real ones differ like this too.
const turns = [9_600, 14_200, 7_400, 21_800];
const thousands = (tokens: number) => `${Math.round(tokens / 1000)}K`;

export default function ContextMeterBasic() {
  const [room, setRoom] = useState(start);
  const [sent, setSent] = useState(0);
  const [attached, setAttached] = useState(0);
  const [isCompacting, setIsCompacting] = useState(false);
  const fixed = 6_400 + 18_200;
  const free = limit - fixed - room.files - room.chat;

  function send() {
    const turn = turns[sent % turns.length];
    setSent(sent + 1);
    setRoom({ ...room, chat: room.chat + Math.min(turn, free), news: turn > free ? "The oldest messages were left out." : `A question and its answer took ${thousands(turn)}.` });
  }

  function attach() {
    const { name, tokens } = files[attached];
    setAttached(attached + 1);
    setRoom({ ...room, files: room.files + tokens, news: `${name} took ${thousands(tokens)}.` });
  }

  async function compact() {
    setIsCompacting(true);
    // Replace this wait with a call that turns the old messages into a summary.
    await new Promise((done) => setTimeout(done, 1200));
    const summary = Math.round(room.chat * 0.12);
    setRoom({ ...room, chat: summary, news: `The chat is a short summary now. That made ${thousands(room.chat - summary)} free.` });
    setIsCompacting(false);
  }

  return (
    <div className="w-full max-w-md rounded-xl border border-transparent bg-card p-4 shadow-(--shadow-box)">
      <ContextMeter
        view="grid"
        limit={limit}
        parts={[
          { name: "Instructions", value: 6_400 },
          { name: "Tools", value: 18_200 },
          { name: "Files", value: room.files },
          { name: "Chat", value: room.chat },
        ]}
        warning={free <= 0 ? "It is full. The oldest messages are left out." : "It is nearly full. Compact the chat to make room."}
      />
      <div className="mt-5 flex flex-wrap gap-2 border-t pt-4">
        <Button size="sm" disabled={isCompacting} onClick={send}>
          Send
        </Button>
        <Button size="sm" variant="secondary" disabled={isCompacting || attached === files.length || files[attached].tokens > free} focusableWhenDisabled onClick={attach}>
          Attach a file
        </Button>
        <Button size="sm" variant="secondary" loading={isCompacting} disabled={room.chat < 10_000} focusableWhenDisabled onClick={compact}>
          Compact
        </Button>
      </div>
      <p role="status" className="mt-3 text-xs text-pretty text-muted-foreground">
        {room.news}
      </p>
    </div>
  );
}
