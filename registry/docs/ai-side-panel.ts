import type { ComponentDocs } from "./types";

export const aiSidePanel: ComponentDocs = {
  name: "ai-side-panel",
  fullPage: true,
  whenToUse: ["Help beside a page people read or edit, such as a wiki page, a listing or a policy."],
  whenNotToUse: [
    "Rewriting words while people type. The page here can be read and changed by the assistant, not typed in.",
    "A chat that is not about the page. Use AI chat.",
    "Changes in code. Use code-diff.",
  ],
  examples: [
    {
      title: "AI side panel",
      description: "Accept a change in the page, or select a few words and ask about them.",
      file: "examples/ai-side-panel/basic.tsx",
    },
  ],
  parts: [
    {
      name: "AiSidePanel",
      props: [
        { name: "page", type: "PageBlock[]", description: "The page as { id, kind, text }. Kind is title, heading or text. Later changes are kept inside." },
        { name: "ask", type: "AskAboutPage", description: "Gets { question, passage, blocks, messages, signal } and gives back pieces of the answer: text, change or place. Throw an error when it fails." },
        { name: "onPageChange", type: "(page: PageBlock[]) => Promise<unknown>", description: "Saves the whole page after people accept or undo a change. Throw an error when it did not work, and people can save again." },
        { name: "messages", type: "PanelMessage[]", default: "[]", description: "The conversation when the page opens." },
        { name: "changes", type: "PageChange[]", default: "[]", description: "The changes that belong to those messages: { id, block, before, after, answer }." },
        { name: "pageQuestions", type: "string[]", default: "[]", description: "What people can ask with one press before they write." },
        { name: "passageQuestions", type: "string[]", default: "[]", description: "What people can ask with one press about the words they chose." },
        { name: "className", type: "string", description: "It is as high as the screen. Give it another height here, such as h-full." },
      ],
    },
  ],
  keyboard: [
    { keys: "Tab", action: "Moves through the page, its open changes and the assistant. Each paragraph has a button to ask about it." },
    { keys: "Enter", action: "On Accept or Refuse: answers, and the focus moves to the next open change. In the message box: sends." },
    { keys: "Escape", action: "Closes the assistant on small screens." },
  ],
  accessibility: [
    "Old words are marked as deleted and new words as inserted, so screen readers can tell them apart.",
    "How many changes wait for an answer is read out.",
    "After the last change, the focus goes to the page.",
    "Selecting words is not needed. Every paragraph has its own button.",
  ],
  aiNotes: [
    "ask calls your server. It is an async generator that yields text, changes and places.",
    "Send the blocks with their ids to your AI and ask it to name the block it wants to change. A change replaces the whole text of one block.",
    "Yield plain text for a block, not markdown. It is compared word by word with the old text.",
    "Nothing in the page changes before people accept. Save the page in onPageChange. Each save waits for the one before it.",
    "Blocks are plain text. If your page has links or bold words, draw them in ai-side-panel-page.tsx and keep data-block and data-words on the same elements.",
    "page, messages and changes are only read when the page opens. To show another page, give the component a new key.",
  ],
  related: ["ai-chat", "chat-thread", "code-diff", "document-reader"],
};
