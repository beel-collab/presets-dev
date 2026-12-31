import type { ComponentDocs } from "./types";

export const aiCommand: ComponentDocs = {
  name: "ai-command",
  whenToUse: ["An app where people search for pages and also ask questions about their own data.", "An AI that can do small things in the app, after people confirm them."],
  whenNotToUse: [
    "Only pages and actions, without an AI. Use a command menu.",
    "Long talks that people come back to. Use an AI chat.",
    "A page with search results and one answer. Use AI search.",
  ],
  examples: [
    { title: "Answer and action", description: "The arrow on the left goes back to the search. Try “late” and “who still owes me money”.", file: "examples/ai-command/basic.tsx" },
    { title: "In a window", description: "Press ⌘K or Ctrl K.", file: "examples/ai-command/window.tsx" },
    { title: "Starting with the search", description: "Type a word to find a page, or four words to ask.", file: "examples/ai-command/search.tsx" },
  ],
  parts: [
    {
      name: "AiCommand",
      description: "The box as a part of a page.",
      props: [
        { name: "groups", type: "AiCommandGroup[]", description: "The pages and actions of your app. Each item has an id, a title and onSelect, and can have an icon, hint, keywords and shortcut." },
        { name: "ask", type: "AiCommandAsk", description: "Answers a question. It gets { question, history, signal } and yields parts: step, text, source and action. Throw an error when it did not work." },
        { name: "onConfirm", type: "(action: AiCommandAction) => Promise<void>", description: "Does what the AI proposed, after people pressed the button. Throw an error when it did not work. Without it actions do not show." },
        { name: "suggestions", type: "string[]", description: "Questions to show while the box is empty." },
        { name: "defaultTurns", type: "AiCommandTurn[]", description: "Questions and answers that are already there." },
        { name: "onSearchChange", type: "(search: string) => void", description: "Called when people type, to search on your server. Put what you find in a group with searched: true." },
        { name: "loading", type: "boolean", default: "false", description: "Set it while your server searches." },
        { name: "placeholder", type: "string", default: '"Search, or ask a question"', description: "The text in the empty box." },
      ],
    },
    {
      name: "AiCommandDialog",
      description: "The same box in a window. It takes all props above.",
      props: [
        { name: "trigger", type: "ReactElement", description: "The element that opens it, such as a Button." },
        { name: "hotkey", type: "boolean", default: "true", description: "Opens it with ⌘K on a Mac and Ctrl K elsewhere." },
        { name: "open", type: "boolean", description: "Whether it is open, when you control it." },
        { name: "onOpenChange", type: "(open: boolean) => void", description: "Called when it opens or closes." },
      ],
    },
    {
      name: "AiCommandAction",
      description: "A type. What the AI wants to do.",
      props: [
        { name: "id", type: "string", description: "Your server finds the action by it." },
        { name: "title", type: "string", description: "What will happen, such as “Move the due date of invoice 2041”." },
        { name: "description", type: "string", description: "One more sentence, for example that it cannot be undone." },
        { name: "changes", type: "ApprovalChange[]", description: "Values from old to new: label, before and after." },
        { name: "confirmLabel", type: "string", description: "The words on the button." },
        { name: "doneText", type: "string", description: "Said after it worked." },
        { name: "destructive", type: "boolean", default: "false", description: "For things that cannot be undone. The button is red and has no keys." },
      ],
    },
  ],
  keyboard: [
    { keys: "⌘K or Ctrl K", action: "Opens and closes the window." },
    { keys: "Up and Down", action: "Move through the list." },
    { keys: "Enter", action: "Opens the row, or sends the question." },
    { keys: "⌘Enter or Ctrl Enter", action: "Asks the AI, whatever row is on. After an answer it confirms the action." },
    { keys: "Esc, or Backspace in an empty box", action: "Goes from the answer back to the search." },
  ],
  accessibility: [
    "The box is a combobox with a listbox. Focus stays in it, and the current row is read out.",
    "The finished answer and a waiting action are announced once, not word by word.",
    "An action never takes the focus, and a destructive one has no keys.",
  ],
  aiNotes: [
    "Never let ask change anything. It only yields an action, and the work happens in onConfirm on your server.",
    "Check in onConfirm again that this person may do it. The id comes back from the browser.",
    "Yield the sources before the text that uses them. The first one is [1].",
    "Pass signal to fetch, so the server stops when people press Stop or go back.",
    "Render one AiCommandDialog for the whole app, and not together with a CommandMenu. Both would open with ⌘K.",
    "Text goes to the AI on Enter when it ends with a question mark, has four words or more, or finds nothing. Do not add a mode switch.",
    "The types for ask and actions come from ai-command-talk.",
  ],
  related: ["command-menu", "ai-search", "ai-chat", "approval", "sources"],
};
