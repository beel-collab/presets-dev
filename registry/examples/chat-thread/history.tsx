"use client";

import { useState } from "react";
import { ChatThread, type ChatThreadMessage } from "@/components/presets/chat-thread";
import { Message } from "@/components/presets/message";

const talk = [
  ["Which pull requests are still open?", "Four are open. The oldest is #438 from Sam, and it has waited for 21 days."],
  ["Remind Sam, but be friendly.", "Done. I asked in Slack if the change is still needed, and offered to fix the conflict."],
  ["Did anything get merged since yesterday?", "Yes, two changes. **#471** removes 14 unused packages, and **#479** keeps people signed in."],
  ["Are our tests getting slower?", "Yes, a little. They take 34 seconds, and took 29 a month ago. Two tests that wait for the database make up most of it."],
];

/** Sample content. Replace it with your own messages. */
function page(number: number): ChatThreadMessage[] {
  return talk.flatMap(([question, answer], index) => {
    const date = new Date(2026, 10, 24 - number * 2 + Math.floor(index / 2), 9 + index).toISOString();
    return [
      { id: `${number}-${index}-question`, from: "person" as const, text: question, date },
      { id: `${number}-${index}-answer`, from: "ai" as const, text: answer, date },
    ];
  });
}

export default function ChatThreadHistory() {
  const [pages, setPages] = useState(1);
  const messages = Array.from({ length: pages }, (_, index) => page(pages - 1 - index)).flat();

  return (
    <div className="flex h-96 w-full max-w-2xl flex-col rounded-xl border border-transparent bg-card shadow-(--shadow-box)">
      <ChatThread
        label="Conversation about pull requests"
        messages={messages}
        hasOlder={pages < 4}
        onLoadOlder={async () => {
          await new Promise((resolve) => setTimeout(resolve, 900));
          setPages(pages + 1);
        }}
      >
        {({ from, text }) => <Message from={from} text={text} />}
      </ChatThread>
    </div>
  );
}
