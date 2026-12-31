import type { ComponentDocs } from "./types";

export const chatThread: ComponentDocs = {
  name: "chat-thread",
  whenToUse: ["The scrolling part of a conversation with an AI."],
  whenNotToUse: ["One question with one answer. A message is enough.", "Comments under a page. A plain list that scrolls with the page is better."],
  examples: [
    { title: "Basic", description: "Ask something, then scroll up while the answer arrives.", file: "examples/chat-thread/basic.tsx" },
    { title: "Before the first message", description: "A few questions to start with, each with its own icon.", file: "examples/chat-thread/start.tsx" },
    { title: "Older messages", description: "Scroll up. Older messages load without moving what you read.", file: "examples/chat-thread/history.tsx" },
  ],
  parts: [
    {
      name: "ChatThread",
      props: [
        { name: "messages", type: "{ id, from, text, status?, date? }[]", description: "All messages, oldest first. Your own objects may hold more." },
        { name: "children", type: "(message) => ReactNode", description: "Draws one message." },
        { name: "empty", type: "ReactNode", description: "Shown while there are no messages, such as ChatStart." },
        { name: "hasOlder", type: "boolean", default: "false", description: "There are older messages to load." },
        { name: "onLoadOlder", type: "() => Promise", description: "Called close to the first message. Put the older ones in front of messages." },
        { name: "label", type: "string", default: '"Conversation"', description: "Names it for screen readers." },
        { name: "locale", type: "string", default: '"en-US"', description: "The language of the day marks." },
      ],
    },
    {
      name: "ChatStart",
      description: "What people see before the first message.",
      props: [
        { name: "title", type: "ReactNode", description: "One line that invites a question." },
        { name: "questions", type: "(string | { text, icon? })[]", description: "Questions people can ask with one press. icon is a small icon or a logo." },
        { name: "onAsk", type: "(question: string) => void", description: "Called with the question they pressed." },
      ],
    },
  ],
  keyboard: [
    { keys: "Tab", action: "Moves to the conversation, then through its buttons and links." },
    { keys: "Up / Down arrow, Page Up / Page Down", action: "Scrolls when the conversation has focus." },
    { keys: "End", action: "Goes to the newest message and follows it again." },
  ],
  accessibility: [
    "Screen readers hear that an answer is being written, and the answer once it is finished. Long answers are cut after 500 letters.",
    "Messages that were there from the start are not read out.",
    "The scroll never moves while people read further up.",
    "After a starter question or Jump to latest, focus goes to the conversation.",
  ],
  aiNotes: [
    "Give it a height: put it in a flex column with a fixed height, such as h-dvh. It fills what is left.",
    "Add the question and the empty answer in the same update, with status thinking. Then only change the text and status of the answer.",
    "Keep each id the same while an answer grows. A new id draws the message again.",
    "Do not scroll it yourself. It follows new text only while people are at the end.",
    "Give all starter questions an icon, or none. An svg only needs stroke=\"currentColor\". Logos keep their own colors.",
    "Give it a key with the id of the conversation, so another conversation opens at its end.",
    "onLoadOlder must return a promise. When it fails, people see a button to try again.",
    "All messages are on the page. Load long conversations in parts with onLoadOlder.",
  ],
  related: ["message", "prompt-input", "reasoning", "markdown"],
};
