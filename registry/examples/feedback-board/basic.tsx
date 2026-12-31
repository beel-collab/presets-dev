"use client";

import { FeedbackBoard, type FeedbackServer } from "@/components/presets/feedback-board";
import { ideas } from "./sample";

const wait = (time: number) => new Promise((resolve) => setTimeout(resolve, time));

// Stands in for your server. It takes a moment and always works.
const calls: FeedbackServer = {
  vote: () => wait(400),
  async post(title, text) {
    await wait(800);
    return { id: crypto.randomUUID(), title, text, author: "You", date: "2026-12-24", votes: 1, voted: true, status: "open" };
  },
};

export default function FeedbackBoardBasic() {
  return <FeedbackBoard ideas={ideas} title="What would make Presets better?" team="Presets" placeholder="Search or add an idea" defaultOpen="previews" calls={calls} />;
}
