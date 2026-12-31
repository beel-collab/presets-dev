import type { ComponentDocs } from "./types";

export const invoices: ComponentDocs = {
  name: "invoices",
  whenToUse: ["A small business that writes its own invoices, and needs to see who has not paid and for how long."],
  whenNotToUse: [
    "The bills that your customers get from you for a plan. Use the billing overview.",
    "A few invoices as one part of a first page. Use the dashboard.",
    "Many rows that get the same change at once. Use bulk actions.",
  ],
  examples: [{ title: "Invoices", file: "examples/invoices/basic.tsx" }],
  parts: [
    {
      name: "Invoices",
      description: "The whole page.",
      props: [
        { name: "business", type: "Business", description: "Who sends the invoices: name, address, email, how to pay, what goes before the number, the tax and the days to pay for new ones, and a logo. It stands on the paper." },
        { name: "today", type: "string", description: "The day of today, such as “2026-12-21”. It decides what is late." },
        { name: "pages, current, user, accountLinks, search, onSignOut", type: "TopBar props", description: "Your bar on top, the same as on your other pages. Its name and logo come from business. Only pages, current and user are needed." },
        { name: "invoices", type: "Invoice[]", description: "Leave it out while you load. The invoices are read once, when they are there." },
        { name: "loading", type: "boolean", default: "false", description: "Shows gray shapes for the list and the paper, also when invoices is missing." },
        { name: "onRetry", type: "() => void", description: "Pass it when loading failed. The page then shows a message with a button that calls it." },
        { name: "onSave", type: "(id, invoice?) => Promise<unknown>", description: "Saves one invoice. Without an invoice, the draft was deleted. Throw an error when it fails." },
        { name: "onSend", type: "(invoice) => Promise<unknown>", description: "Sends the email with the invoice. It stays a draft until this is done. Throw an error when nothing went out." },
        { name: "onRemind", type: "(invoice, message) => Promise<unknown>", description: "Sends the reminder that people wrote. Throw an error when it did not go out. The words stay then." },
      ],
    },
    { name: "Paper", description: "The sheet itself, for the finished invoice and for the form. In invoices-paper.tsx." },
    { name: "addUp, statusOf, findProblems", description: "The sums, the state and the checks, without React. In invoices-sums.ts, so your server can use them too." },
  ],
  keyboard: [
    { keys: "Up / Down arrow, Home, End", action: "Go through the list. Where there is room, the invoice shows beside it at once." },
    { keys: "Enter", action: "In the list, it opens the invoice. In a line of a draft, it goes to the next line, or adds one." },
    { keys: "Down arrow", action: "In the search box, it goes to the first invoice that was found." },
    { keys: "Esc", action: "Clears the search, and closes the menu or the reminder." },
  ],
  accessibility: [
    "The number of days is written out, such as “28 days late”, so nothing depends on color.",
    "When something is missing, each field says what, and the focus goes to the first one.",
    "After sending, the focus goes to the title of the invoice. After deleting a draft, it goes to the next one in the list. After Undo, it goes to the invoice that came back.",
    "Sent, paid and reminded are announced, each with an Undo button.",
    "People who asked for less motion see the stamp and the moved rows at once.",
  ],
  aiNotes: [
    "Show it as the whole page, from a client component, since it takes functions. It already has a <main> and an h1.",
    "Add <Toaster /> from components/presets/toast once in the root layout. Without it, Undo and the errors do not show.",
    "Work out `today` on the server, for the time zone of the business. Do not call new Date() while rendering. Set `locale` and `currency` at the top of invoices-business.ts.",
    "onSend and onRemind have to send real emails. After that, onSave gets the same invoice with its number and day, or with one more reminder. Undo only calls onSave, with those taken out again. So let the server wait about ten seconds before an email goes, and stop it then, or Undo comes too late.",
    "Amounts are whole cents. Totals are never saved, they come from addUp. Run addUp and findProblems again on the server, and do not trust a total from the browser.",
    "The next number is worked out in the browser. With more than one person, let the server give it, or two invoices get the same number.",
    "onSave gets the newest version about half a second after a change, one call at a time for each invoice. Do not write its answer back into the page: it would undo what people typed meanwhile.",
  ],
  related: ["billing-overview", "bulk-actions", "money-input", "top-bar", "dashboard", "order-summary"],
};
