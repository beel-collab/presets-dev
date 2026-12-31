"use client";

import { useState } from "react";
import { ChatStart, ChatThread, type ChatThreadMessage } from "@/components/presets/chat-thread";
import { Message } from "@/components/presets/message";
import { AppLogo } from "@/registry/examples/logos/app-logo";

const questions = [
  { text: "What waits for my review?", icon: <AppLogo app="github" /> },
  { text: "Sum up #releases since Monday", icon: <AppLogo app="slack" /> },
  { text: "Turn my notes into issues", icon: <AppLogo app="linear" /> },
  { text: "What changed in the checkout design?", icon: <AppLogo app="figma" /> },
];

export default function ChatThreadStart() {
  const [messages, setMessages] = useState<ChatThreadMessage[]>([]);

  return (
    <div className="flex h-96 w-full max-w-2xl flex-col rounded-xl border border-transparent bg-card shadow-(--shadow-box)">
      <ChatThread
        label="New conversation"
        messages={messages}
        empty={
          <ChatStart
            title="What are we working on?"
            questions={questions}
            onAsk={(text) =>
              setMessages([
                { id: "question", from: "person", text },
                { id: "answer", from: "ai", text: "", status: "thinking" },
              ])
            }
          />
        }
      >
        {({ from, text, status }) => <Message from={from} text={text} status={status} />}
      </ChatThread>
    </div>
  );
}
