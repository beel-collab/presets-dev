import type { ComponentDocs } from "./types";

export const supportInbox: ComponentDocs = {
  name: "support-inbox",
  whenToUse: ["A team that answers questions from customers together, and needs to see who takes which one and who waits longest."],
  whenNotToUse: [
    "One long talk with one customer, with their orders beside it. Use the conversation.",
    "Messages from the product to one person. Use the notification center.",
    "Requests that only need a yes or a no. Use the approval queue.",
  ],
  examples: [{ title: "Support inbox", file: "examples/support-inbox/basic.tsx" }],
  parts: [
    {
      name: "SupportInbox",
      description: "The whole page.",
      props: [
        { name: "questions", type: "Question[]", description: "The questions to start with, read once when loading is over. Leave them out while you load." },
        { name: "me", type: "string", description: "The name of the person who is signed in, as it is in team." },
        { name: "team", type: "Teammate[]", description: "Everybody who can answer, each with name and status: online, away or offline." },
        { name: "now", type: "string", description: "The local time it is now, such as “2027-03-17T10:40”. Waiting times and new answers use it." },
        { name: "answerWithin", type: "number", default: "4", description: "The team promises an answer within this many hours. Questions past it are on top." },
        { name: "savedAnswers", type: "SavedAnswer[]", description: "Answers people give often, each with name and text. {name} in a text becomes the first name of the customer. Without them, there is no button." },
        { name: "company, logo, links, bottomLinks, current, user, accountLinks, onSignOut", type: "SidebarLayout props", description: "The menu on the left. Pass the same ones as on your other pages. Without links there is no menu, for a page that already stands inside your own frame." },
        { name: "loading", type: "boolean", default: "false", description: "Shows gray shapes in the list, also when questions are missing." },
        { name: "onRetry", type: "() => void", description: "Pass it when loading failed. The page then shows a message with a button that calls it." },
        { name: "onSave", type: "(question) => Promise<unknown>", description: "Saves who has a question and its state. Throw an error when it did not work. The change stays on the page, marked as not saved." },
        { name: "onSend", type: "(question, text) => Promise<unknown>", description: "Sends an answer. Throw an error when it did not work. The text comes back into the box and the question into the list." },
        { name: "onListen", type: "(tell) => () => void", description: "Connects to your server for new questions and what the others do. Returns a function that ends it. Without it, new questions show up after a reload." },
        { name: "onWriting", type: "(id, isWriting) => Promise<unknown>", description: "Tells the others that this person started or stopped writing. When it fails, nobody is told." },
      ],
    },
  ],
  keyboard: [
    { keys: "Up / Down arrow, J / K", action: "Goes through the questions. Home and End go to the first and the last." },
    { keys: "Enter", action: "Opens the question under its row, with the cursor in the answer." },
    { keys: "Esc", action: "Goes from the answer to the row, and then closes it. The text stays." },
    { keys: "T, A, S, E, Z", action: "On a row: take it, give it to someone, snooze, close, and undo the last change." },
    { keys: "Cmd or Ctrl + Enter", action: "Sends the answer and opens the next question. With Shift, it also closes the question." },
  ],
  accessibility: [
    "The letters work only while a row has the focus, so they never disturb typing or a screen reader. A small bar shows them at that moment.",
    "When a question leaves the list, the focus goes to the next one, or to the title when it was the last.",
    "The circle for the waiting time has an exclamation mark when it is too long, and every row says it in words.",
  ],
  aiNotes: [
    "Show it as the whole page: return <SupportInbox> from the route. It already has a <main> and an h1. Pass links for the menu on the left, and leave them out inside a SidebarLayout of your own.",
    "Add <Toaster /> from components/presets/toast once in the root layout. Without it, Undo and errors do not show.",
    "answerWithin sorts the list and fills the circles. Pass what your team really promises. In savedAnswers, {name} becomes the first name of the customer.",
    "now is the time on the clock of the team, without a time zone. Take it on the server, pass a new one about once a minute, and do not call new Date() while rendering.",
    "onListen gets a function to call for each event: writing, answered or new. Send what onWriting tells you to the others as a writing event, or they do not see who is answering.",
    "What another person answers stays in the list, in its place, until people do something. Do not remove it at once: rows would jump away under the mouse.",
    "Undo sends a second save with the old state. Nothing is held back on your side, so do not add a delay.",
  ],
  related: ["conversation", "notification-center", "approval-queue", "help-center", "support-widget", "mail-sidebar", "lead-list"],
};
