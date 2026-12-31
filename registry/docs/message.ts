import type { ComponentDocs } from "./types";

export const message: ComponentDocs = {
  name: "message",
  whenToUse: ["One message in a conversation between a person and an AI."],
  whenNotToUse: [
    "The whole conversation with scrolling. Put messages in a chat thread.",
    "A short note that something worked. Use a toast.",
  ],
  examples: [
    { title: "Basic", description: "Try again, look at the earlier version, or edit the question.", file: "examples/message/basic.tsx" },
    { title: "Thinking, stopped and failed", file: "examples/message/states.tsx" },
    { title: "Files and long text", description: "A long paste is folded, so the answer stays close.", file: "examples/message/files.tsx" },
  ],
  parts: [
    {
      name: "Message",
      props: [
        { name: "from", type: '"person" | "ai"', description: "Who wrote it." },
        { name: "text", type: "string", description: "The text. It is read as markdown when it is from the AI." },
        { name: "status", type: '"done" | "thinking" | "streaming" | "stopped" | "failed"', default: '"done"', description: "Where the answer is." },
        { name: "files", type: "{ name, size?, preview?, href? }[]", description: "Files that came with it. Ones with a preview show as pictures." },
        { name: "error", type: "ReactNode", description: "What went wrong, when status is failed." },
        { name: "onRetry", type: "() => void", description: "Adds a button that asks for another answer." },
        { name: "onEdit", type: "(text: string) => void", description: "Adds a button that lets people change the text in place." },
        { name: "versions", type: "{ current, count, onChange }", description: "Moves between tries. The first is 1." },
        { name: "actions", type: "ReactNode", description: "More buttons after copy, edit and try again." },
        { name: "children", type: "ReactNode", description: "Drawn instead of the text. The copy button still copies text." },
      ],
    },
    {
      name: "MessageAction",
      description: "One more icon button for actions.",
      props: [{ name: "label", type: "string", description: "Its name, for the tooltip and screen readers." }],
    },
  ],
  keyboard: [
    { keys: "Tab", action: "Moves through the buttons. Hidden buttons show when they get focus." },
    { keys: "Enter", action: "Sends the edited text." },
    { keys: "Shift + Enter", action: "Makes a new line while editing." },
    { keys: "Esc", action: "Closes the editor when nothing was changed." },
  ],
  accessibility: [
    "Each message is an article named You or Answer. Change the name with aria-label.",
    "The edit and copy buttons of your own messages always show on touch screens.",
    "Focus moves into the text box when editing starts and back to the edit button when it ends.",
    "After Try again, focus stays on the message while the button is hidden.",
    "A failed answer is read out at once. Text that is still arriving is not.",
  ],
  aiNotes: [
    "Set status to thinking before the first word and to streaming after it. The buttons stay hidden until it is done, stopped or failed.",
    "onEdit gets the new text only. Remove the messages after it and ask again yourself.",
    "Keep the text that already arrived when status is stopped or failed.",
    "When you pass children, also pass text, so copy keeps working.",
    "preview must be an address you trust, such as an object URL or your own storage.",
    "It does not keep versions. Store each answer and pass the current one as text.",
  ],
  related: ["chat-thread", "markdown", "reasoning", "response-feedback", "reactions"],
};
