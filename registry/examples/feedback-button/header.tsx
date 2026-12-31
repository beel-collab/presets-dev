"use client";

import { FeedbackButton } from "@/components/presets/feedback-button";

export default function FeedbackButtonHeader() {
  // Stands in for your server.
  const send = () => new Promise((done) => setTimeout(done, 700));

  return (
    <header className="flex w-full max-w-lg items-center gap-3 border-b pb-3">
      <h3 className="font-semibold">Orders</h3>
      <FeedbackButton variant="secondary" size="sm" thanks="Got it" question="What do you think of the new list?" placeholder="Tell us what helps and what does not." onSend={send}>
        How is the new list?
      </FeedbackButton>
    </header>
  );
}
