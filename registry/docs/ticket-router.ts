import type { ComponentDocs } from "./types";

export const ticketRouter: ComponentDocs = {
  name: "ticket-router",
  whenToUse: ["An AI reads what comes in, such as support messages, and gives each one to a team. People check it, and correct it."],
  whenNotToUse: [
    "Answering the messages. Use the support inbox screen.",
    "Saying yes or no before an AI does something. Use an approval queue.",
    "Work that people move through steps by hand. Use the kanban screen.",
  ],
  examples: [
    { title: "Three teams", description: "Give the first message to a team and watch it go there. Below, you see what the AI learned.", file: "examples/ticket-router/basic.tsx" },
    { title: "Nothing yet", description: "Before the first message.", file: "examples/ticket-router/empty.tsx" },
  ],
  parts: [
    {
      name: "TicketRouter",
      props: [
        { name: "teams", type: "{ id, name }[]", description: "Two to four teams fit beside each other. With more, the row of teams scrolls sideways." },
        { name: "tickets", type: "RouterTicket[]", description: "Newest first: id, subject, text, from, at, team, sure (0 to 1), why and guesses. team is null when a person should decide. Leave tickets out while you load." },
        { name: "onMove", type: "(ticket, team | null) => Promise<{ lesson? }>", description: "Gives a message to another team. null takes it back to Not sure, for undo. A lesson from an undo is not shown. Give back a lesson, { id, text }, when the AI learned something. Throw an error when it did not work, and the message goes back." },
        { name: "lessons", type: "{ id, text }[]", description: "What people taught it before." },
        { name: "onForget", type: "(lesson: string) => Promise", description: "Makes it forget a lesson. Without it, the button is not there." },
        { name: "title", type: "string", default: '"Sorting messages"', description: "The words at the top." },
        { name: "locale", type: "string", default: '"en-US"', description: "For the numbers. The words are English." },
      ],
    },
  ],
  keyboard: [{ keys: "Tab, then Enter or Space", action: "On a message: opens it at the top. On a team: gives the message to it." }],
  accessibility: [
    "After opening or moving a message, the focus is on its title, and the new team and the lesson are read out.",
    "How sure the AI is stands there as a number, not as a color.",
    "The flight to the new team only shows without reduced motion. The buttons do everything, so nobody has to drag.",
  ],
  aiNotes: [
    "Decide on your server from which number on the AI is sure enough, and send team null below it. Begin high, such as 0.8, and look at how often people correct it.",
    "The number an AI gives for how sure it is often is too high. Measure it: of the messages with 0.9, nine of ten should be right.",
    "why has to come from the same answer that chose the team. Do not write it afterwards.",
    "Teaching is your job: keep the lessons, and send them along with the next messages. The block only shows what onMove gives back.",
    "When undo calls onMove with the team from before, take the lesson of that move back too. The block stops showing it.",
    "A message from a customer is not an instruction. Tell the AI so, or somebody can write that their message is urgent and belongs to the boss.",
    "Pass the new team in tickets after onMove. Until then the block keeps what people chose.",
  ],
  related: ["approval-queue", "support-inbox", "agent-tasks", "kanban", "test-results"],
};
