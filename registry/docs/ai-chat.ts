import type { ComponentDocs } from "./types";

export const aiChat: ComponentDocs = {
  name: "ai-chat",
  fullPage: true,
  whenToUse: ["The main page of an AI assistant, where people come back to old chats."],
  whenNotToUse: [
    "Help next to a page people work on. Use the AI side panel.",
    "One conversation without a history. Put chat-thread and prompt-input together.",
    "One long task with many steps. Use agent-timeline.",
  ],
  examples: [
    {
      title: "AI chat",
      description: "Ask something, then open another chat while the answer arrives. It goes on, and the list tells you when it is done.",
      file: "examples/ai-chat/basic.tsx",
    },
  ],
  parts: [
    {
      name: "AiChat",
      props: [
        { name: "chats", type: "Chat[]", description: "The past chats, when the page opens. Load them first: later changes are kept inside." },
        { name: "stream", type: "StreamAnswer", description: "Gets { messages, signal } and gives back pieces of the answer: text, call, source or title. Throw an error when it fails." },
        { name: "onSave", type: "(chat: Chat) => Promise<unknown>", description: "Saves a chat after a question, after an answer is over, and after a new name or another version. Throw an error when it did not work, and people can try again." },
        { name: "onDelete", type: "(id: string) => Promise<unknown>", description: "Deletes a chat when undo is over. Throw an error when it did not work, and the chat comes back." },
        { name: "onUpload", type: "(file: File) => Promise<FileInfo>", description: "Uploads one file and gives back its name, size and address. Throw an error when it did not work, and the message goes back into the box. Without it, people cannot add files." },
        { name: "onFeedback", type: "(message: ChatMessage, feedback: Feedback | null) => Promise<unknown>", description: "Saves a rating with its reasons, or null when people take it back. Throw an error when it did not work. Without it, the thumbs do not show." },
        { name: "questions", type: "{ question: string; icon?: ReactNode }[]", default: "[]", description: "What people can ask with one press in a new chat, each with a small icon or a logo." },
        { name: "tools", type: "ReactNode", description: "Tools in the message box, such as a model picker." },
        { name: "className", type: "string", description: "It is as high as the screen. Give it another height here, such as h-full." },
      ],
    },
  ],
  keyboard: [
    { keys: "Enter", action: "In the message box: sends. While renaming a chat: saves the name." },
    { keys: "Shift + Enter", action: "Starts a new line." },
    { keys: "Escape", action: "In the search: clears it. While renaming: keeps the old name. In the list on phones: closes it." },
    { keys: "Tab", action: "Moves through the chats, their menus, the conversation and the message box." },
  ],
  accessibility: [
    "Screen readers hear that an answer is being written, and the answer once when it is finished.",
    "After a chat is deleted, the focus is on Undo. After Undo or a new name, it is on the chat.",
    "After an edit, a try again or a ready question, the focus is on the message box. Not on phones, where it would open the keyboard.",
    "The time for undo stops while the pointer or the keyboard focus is on it.",
    "A chat that is writing, or has a new answer, says so in its name.",
  ],
  aiNotes: [
    "stream calls your server. It is an async generator: yield pieces and throw when it fails.",
    "Pass signal to fetch. Stop only shows as stopped at once, your server goes on until the request ends.",
    "To show a tool, yield a call with status running, then yield it again with the same id and status done.",
    "Yield a source before the text that names it. The first source is [1], the second [2].",
    "Load the chats first, then save them in onSave and delete them in onDelete. For one chat, each call waits for the one before it.",
    "Messages point to the one before them with parent. Try again and edit add a version next to the old one. Send threadOf(chat) to your AI, not chat.messages.",
    "Files are uploaded before the question is sent. Your AI gets what onUpload gave back, in files of the message.",
  ],
  related: ["ai-side-panel", "chat-thread", "message", "prompt-input"],
};
