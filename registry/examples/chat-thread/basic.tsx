"use client";

import { useEffect, useState } from "react";
import { ChatThread, type ChatThreadMessage } from "@/components/presets/chat-thread";
import { Message } from "@/components/presets/message";
import { PromptInput } from "@/components/presets/prompt-input";

const answers = [
  `Three things need a decision before Friday. The rest is done.

1. **Who reviews pull request #482.** It fixes the slow checkout, and nobody has read it.
2. **When the old API goes away.** The docs say March, the email to customers says June.
3. **Who watches the errors on Friday.** Paige and Owen are both away after four.

The date matters most, because customers plan with it. I would keep June and change the docs.`,
  `Here is a short version you can send as it is.

> Hi all, three open points before Friday. Please answer under each one by Wednesday noon.

It names one person for each point:

| Point | Who decides |
| :--- | :--- |
| Review of #482 | Paige Nash |
| Date for the old API | Owen Adams |
| Errors on Friday | Lena Hoff |

Send it today. Wednesday leaves one day to change the docs, and that needs a review too.

If someone does not answer in time, take the safe choice: keep the later date, and release on Monday. Both are easy to change.`,
];

const start: ChatThreadMessage[] = [
  { id: "0", from: "person", text: "What is still open before we release on Friday?" },
  { id: "1", from: "ai", text: answers[0] },
];

export default function ChatThreadBasic() {
  const [messages, setMessages] = useState(start);
  const last = messages.at(-1);
  const busy = last?.status === "thinking" || last?.status === "streaming";

  function update(change: Partial<ChatThreadMessage>) {
    setMessages((now) => now.map((message, index) => (index === now.length - 1 ? { ...message, ...change } : message)));
  }

  // A fake stream. Replace it with the text your server sends.
  useEffect(() => {
    if (!last || !busy) return;
    const answer = answers[(messages.length / 2 - 1) % answers.length];
    const timer = setTimeout(
      () => {
        const text = answer.slice(0, last.text.length + 4);
        update({ text, status: text === answer ? "done" : "streaming" });
      },
      last.status === "thinking" ? 1200 : 20,
    );
    return () => clearTimeout(timer);
  }, [busy, last, messages.length]);

  function ask(text: string) {
    const id = String(messages.length);
    setMessages([...messages, { id, from: "person", text }, { id: `${id}-answer`, from: "ai", text: "", status: "thinking" }]);
  }

  return (
    <div className="flex h-[36rem] w-full max-w-2xl flex-col rounded-xl border border-transparent bg-card shadow-(--shadow-box)">
      <ChatThread messages={messages}>
        {({ from, text, status }) => <Message from={from} text={text} status={status} onRetry={from === "ai" ? () => update({ text: "", status: "thinking" }) : undefined} />}
      </ChatThread>
      <div className="px-3 pb-3">
        <PromptInput placeholder="Ask about the release" busy={busy} onSend={({ text }) => ask(text)} onStop={() => update({ status: "stopped" })} />
      </div>
    </div>
  );
}
