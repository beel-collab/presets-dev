import type { ComponentDocs } from "./types";

export const accountHealth: ComponentDocs = {
  name: "account-health",
  whenToUse: ["A team that looks after customers with contracts and wants to talk to them before they leave.", "Work through a short list each morning: read why, write, mark as done."],
  whenNotToUse: ["Thousands of customers who pay little. Use retention to see the pattern.", "Finding and editing customers. Use a table.", "What changed in the income. Use revenue changes."],
  examples: [
    {
      title: "Account health",
      description: "Each customer comes with the reasons in words and a message to start with. Look back 26 weeks, and a customer that slowly uses less shows up too. Mark one as done and the money at the top goes down.",
      file: "examples/account-health/basic.tsx",
    },
  ],
  parts: [
    {
      name: "AccountHealth",
      props: [
        { name: "accounts", type: "Account[]", description: "Leave it out while you load. The customers with facts only: what they pay, how much they used each week, the last talk, open problems, late invoices. The reasons are worked out." },
        { name: "today", type: "string", description: 'The day of today, such as "2026-12-23". Everything about time comes from it.' },
        { name: "onAction", type: "(accountId: string, action: AccountAction | null) => Promise", description: "Saves that somebody took care of a customer, with the message. action is null when people undo it. Throw an error when it did not work: the customer comes back to the list." },
        { name: "sender", type: "string", description: "Your name, under the message." },
        { name: "unit", type: "string", description: 'What is counted each week, such as "Deployments".' },
        { name: "periods", type: "number[]", description: "How many weeks to look back, such as [12, 26]. People switch between them, and it starts with the first. Without it, all weeks count and there is no switch." },
        { name: "format", type: "Intl.NumberFormatOptions", default: "whole dollars", description: "How to write the money." },
        { name: "title", type: "string", default: '"Income that may leave"', description: "The name at the top." },
        { name: "loading", type: "boolean", default: "false", description: "Shows gray shapes, also when accounts are missing." },
        { name: "failed", type: "boolean", default: "false", description: "Says that loading did not work." },
        { name: "onRetry", type: "() => void", description: "Adds a button to try again when loading failed." },
        { name: "locale", type: "string", default: '"en-US"', description: "The language for numbers and dates." },
      ],
    },
  ],
  keyboard: [
    { keys: "Tab", action: "Moves through the customers, then to the message and the buttons." },
    { keys: "Enter or Space", action: "On a customer, shows it. In a narrow place it opens from the bottom or the side." },
    { keys: "Escape", action: "Closes it again and goes back to the customer in the list." },
  ],
  accessibility: [
    "How likely somebody is to leave is a group with a name, and how strong a reason is, is also said in words.",
    "After Mark as done, the next customer opens, the keyboard goes to its name, and a short message says both.",
    "How much a reason counts is said with its place in the list and a word for screen readers, not only with yellow, orange and red.",
  ],
  aiNotes: [
    "The rules are in account-health-reasons.ts. Read them and change them: the limits, the words and the messages are only a start.",
    "Pass facts, not a score. People trust a reason they can check, and nobody can check 62 of 100.",
    "Mark as done does not send the message. People copy it with the main button. To send it from here, do it in onAction.",
    "What was marked as done is only kept until the page is loaded again. Leave out or change those customers on your server.",
    "The amount at the top counts only customers who are likely to leave and nobody took care of yet.",
    "use needs at least eight weeks before it says anything. The last four are compared with all weeks before them, or with those in the chosen period.",
    "Pass today from your server. A date made while rendering can differ between server and browser.",
  ],
  related: ["retention", "revenue-changes", "table", "sparkline", "lead-list"],
};
