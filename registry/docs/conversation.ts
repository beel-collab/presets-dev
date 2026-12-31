import type { ComponentDocs } from "./types";

export const conversation: ComponentDocs = {
  name: "conversation",
  whenToUse: ["One customer with a long story: emails, chats, calls and notes of the team in one line, with their orders beside it and an answer that an assistant prepared."],
  whenNotToUse: [
    "Many short questions that a team shares. Use the support inbox.",
    "A person who talks with an AI. Use the AI chat.",
    "A list of what happened, without an answer. Use the activity feed.",
  ],
  examples: [{ title: "Conversation", file: "examples/conversation/basic.tsx" }],
  parts: [
    {
      name: "Conversation",
      description: "The whole page.",
      props: [
        { name: "entries", type: "Entry[]", description: "The talk so far, oldest first, read once when loading is over. Leave it out while you load." },
        { name: "subject", type: "string", description: "What it is about. It is the title of the page." },
        { name: "customer", type: "Customer", description: "Name, city, since, email and phone. Leave it out while you load." },
        { name: "inboxHref", type: "string", description: "Your list of questions, for the arrow on top. Without it, there is no arrow." },
        { name: "orders", type: "Order[]", description: "What they bought, newest first. Leave it out while you load." },
        { name: "talk", type: "Talk", description: "Who has it (owner), and whether it is open, answered, snoozed or closed. Read once. Leave it out while you load." },
        { name: "me", type: "string", description: "The name of the person who is signed in, as it is in team." },
        { name: "team", type: "Teammate[]", description: "Everybody who can answer, each with name and status: online, away or offline." },
        { name: "now", type: "string", description: "The local time it is now, such as “2027-03-17T10:40”. Waiting times and new answers use it." },
        { name: "draft", type: "Draft | null", description: "What the assistant wrote before the page opened, with the facts to check. Without it, the box is empty." },
        { name: "loading", type: "boolean", default: "false", description: "Shows gray lines, also when entries, customer, orders or talk are missing." },
        { name: "onRetry", type: "() => void", description: "Pass it when loading failed. The page then shows a message with a button that calls it." },
        { name: "onSend", type: "(entry) => Promise<unknown>", description: "Sends an answer or saves a note. Throw an error when it did not work. The text comes back into the box." },
        { name: "onSave", type: "(talk) => Promise<unknown>", description: "Saves who has it and whether it is open, snoozed or closed. Throw an error when it did not work. The change stays on the page, and a message says so." },
        { name: "onDraft", type: "(channel) => Promise<Draft>", description: "Asks your AI for a draft. Throw an error when it did not work. Without it, there is no button for it." },
        { name: "onListen", type: "(tell) => () => void", description: "Connects to your server for new messages. Returns a function that ends it. Without it, they show up after a reload." },
      ],
    },
  ],
  keyboard: [
    { keys: "Enter", action: "On “It is right”: goes to the next fact of the draft. After the last one the focus is on the send button." },
    { keys: "Cmd or Ctrl + Enter", action: "Sends the answer or saves the note. While there are facts to check, it goes to the check." },
    { keys: "Left / Right arrow", action: "Changes between email, chat and note, when that control has the focus." },
    { keys: "Up / Down arrow", action: "Scrolls the talk when it has the focus." },
  ],
  accessibility: [
    "Each entry has a heading with the name and says if it is an email, a chat, a call or a note.",
    "The fact to check is read out with its source. The marks in the text are only an extra, for people who see them.",
    "After sending, the focus is in the empty box on large screens. On small ones the sheet closes and it goes back to the button.",
  ],
  aiNotes: [
    "Show it as the whole page: return <Conversation> from the route. It already has a <main> and an h1.",
    "Add <Toaster /> from components/presets/toast once in the root layout. Without it, Undo and errors do not show.",
    "The page says how long the customer waits. It counts from their first message after the last answer or call.",
    "now is the time on the clock of the team, without a time zone. Take it on the server, pass a new one about once a minute, and do not call new Date() while rendering.",
    "Pass the address of your list of questions as inboxHref, for the arrow on top.",
    "Your AI has to return the facts with the draft: the exact words in the text, and where it has them from. Set isUnsure when it found no proof. A fact whose words are not in the text is not shown.",
    "The send button waits until a person said yes to each fact or changed its words. Keep that on the server too when it matters, since the page can be changed.",
    "A new draft never replaces text that people wrote. It waits until they add it.",
    "Notes and answers have their own text. Do not join them in one state, or a note can go to the customer.",
  ],
  related: ["support-inbox", "chat-thread", "approval-queue", "activity-feed", "call-summary"],
};
