import type { ComponentDocs } from "./types";

export const leadList: ComponentDocs = {
  name: "lead-list",
  whenToUse: ["Sales people who start the day with one question: who do I talk to next, and why.", "Any list of people with an order, where each one needs a note, a day for a call, or a later try: applicants, partners, testers."],
  whenNotToUse: [
    "Everything about one person, and finding people by name. Use contacts.",
    "Customers you already have and may lose. Use account health.",
    "Messages that wait for an answer. Use the support inbox.",
    "Sorting, filtering and changing many rows. Use a data table.",
  ],
  examples: [
    {
      title: "Lead list",
      description: "Write a note, plan a call or choose Not now. The lead moves to its new place and the next one opens.",
      file: "examples/lead-list/basic.tsx",
    },
  ],
  parts: [
    {
      name: "LeadList",
      props: [
        { name: "leads", type: "Lead[]", description: "Leave it out while you load. The people: id, name, company, wants, reasons, and value, source, next, phone, email and history when you have them. next is what to do and by which day." },
        { name: "today", type: "string", description: 'The day of today, such as "2026-12-23". It decides who is back in the list and what the menus offer.' },
        { name: "onStep", type: "(leadId: string, step: LeadStep | null) => Promise<unknown>", description: "Saves a step: kind (note, call or later), on, note and date. It is null when people take the last step back. Throw an error when it did not work." },
        { name: "title", type: "string", default: '"Who to talk to next"', description: "The name at the top." },
        { name: "format", type: "Intl.NumberFormatOptions", default: "whole euros", description: "How to write the value of a deal." },
        { name: "loading", type: "boolean", default: "false", description: "Shows gray shapes, also when leads are missing." },
        { name: "failed", type: "boolean", default: "false", description: "Says that loading did not work." },
        { name: "onRetry", type: "() => void", description: "Adds a button to try again when loading failed." },
        { name: "locale", type: "string", default: '"en-US"', description: "The language for money and dates." },
      ],
    },
    { name: "rank", description: "In lead-list-state.ts. Adds up the reasons of a lead, together with what people did. Change here how much a talk today or a planned call counts." },
  ],
  keyboard: [
    { keys: "Tab", action: "Moves through the open lead: phone, email, note, the three buttons. After it come the other leads and the ones that come back later." },
    { keys: "Enter", action: "On a lead: opens it in its place. On Plan call or Not now: shows the days." },
    { keys: "Arrow up and down", action: "In the menus: moves through the days." },
  ],
  accessibility: [
    "The score is text, and every reason has its points as text. The ring and the bar only repeat them. What is taken off has stripes.",
    "After a step the focus goes to the name of the lead that opened next. The line below the title says what was saved, and has the button to undo it.",
    "After undo and after Bring back, the focus goes to the name of that lead.",
    "Opening a lead never puts the focus into the note, so no keyboard opens on a phone.",
    "With reduced motion the leads are in their new place at once.",
  ],
  aiNotes: [
    "onStep is called right after a press, one call after the other for each lead. When it throws, the lead goes back to where it was, the note is in its field again, and the line at the top says so.",
    "Pass today from your server. A date made while rendering can differ between server and browser.",
    "Give every lead a source and a next step with a day. Without them the row says Not known and Nothing planned. A day before today is said as late, in red and in words.",
    "There is no hidden score. It is the sum of the points in reasons, so write reasons people understand and give them points on your server. About 100 is a very good lead.",
    "The list adds reasons by itself: You talked today takes up to 50 off, a planned call on its day adds 40, and a later try adds 20. Do not send these from the server too.",
    "Bring back calls onStep with the same step and today as its date. Replace the last step then, do not add one.",
    "Undo has no time limit, but only the last step can be taken back. The server gets it at once, so do not send emails to the lead from onStep.",
    "Notes that are not saved stay while people open other leads, but not after the page is closed.",
    "The phone number and the email are normal links. They do not record that a call took place.",
  ],
  related: ["contacts", "account-health", "support-inbox", "data-table", "date-picker"],
};
