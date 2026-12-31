import type { ComponentDocs } from "./types";

export const billingOverview: ComponentDocs = {
  name: "billing-overview",
  whenToUse: ["The billing page in the settings of something people pay for again and again.", "Telling people that a payment failed, in the place where they can fix it."],
  whenNotToUse: [
    "Costs that depend on how much people use. Use usage billing.",
    "Choosing another plan. Use plan comparison, and link to it from here.",
    "Paying for a first order. Use checkout.",
  ],
  examples: [
    {
      title: "Billing overview",
      description: "The last payment failed. Press Use another card, type 4242 4242 4242 4242, and see the rest follow.",
      file: "examples/billing-overview/basic.tsx",
    },
  ],
  parts: [
    {
      name: "BillingOverview",
      props: [
        { name: "plan", type: "BillingPlan", description: "Leave it out while you load. The name, a short note such as \"Paid every month\", and the address of the page to change it." },
        { name: "next", type: "NextPayment | null", description: "Leave it out while you load. The day and the lines of the next bill, without tax. A line can have the logo of what it was used for in icon. null when nothing will be charged." },
        { name: "taxRate", type: "number", description: "In hundredths of a percent, so 19% is 1900." },
        { name: "taxName", type: "string", default: '"VAT"', description: "What the tax is called." },
        { name: "card", type: "SavedCard | null", description: "Leave it out while you load, and pass null when there is none. The id at your payment provider, the last four digits, the month it expires, and in logo the logo of its brand." },
        { name: "invoices", type: "Invoice[]", description: "Leave it out while you load. The newest first. Each has a number, a day, an amount, a status and the address of its PDF." },
        { name: "problem", type: "PaymentProblem | null", description: "The invoice that is not paid, why, when you try again, and when the plan stops. Leave it out when all is well." },
        { name: "onPay", type: "(invoice: string, card: SavedCard) => Promise<unknown>", description: "Pays the open invoice. Throw an error when the card is declined." },
        { name: "onSaveCard", type: "(fields: HTMLElement) => Promise<SavedCard>", description: "Saves the card at your payment provider and gives back its id, the last four digits and the month. It gets the box with the card fields. Throw an error when the card is declined." },
        { name: "onCardChange", type: "(card: SavedCard) => void", description: "Called with the new card after your payment provider saved it." },
        { name: "currency", type: "string", default: '"USD"', description: "Three letters. It also decides how many decimals there are." },
        { name: "locale", type: "string", default: '"en-US"', description: "The language for money and dates." },
        { name: "loading", type: "boolean", default: "false", description: "Shows gray shapes, also when plan, next, card or invoices are missing." },
        { name: "failed", type: "boolean", default: "false", description: "Says that loading did not work." },
        { name: "onRetry", type: "() => void", description: "Adds a button to try again when loading failed." },
      ],
    },
  ],
  keyboard: [
    { keys: "Tab", action: "Moves through the ways to pay, the plan, the card and each download." },
    { keys: "Enter in the card form", action: "Saves the card, and pays when something is open." },
    { keys: "Escape", action: "Closes the card form." },
  ],
  accessibility: [
    "A failed payment is read out as an alert, and so is a card that is declined.",
    "After paying, the focus goes to the message that says so, because the buttons are gone.",
    "Each download says which invoice it is for. Each status has a word and a mark, not only a color.",
  ],
  aiNotes: [
    "No payment provider is connected. card-fields.tsx is only a stand-in: replace the whole file with the fields of your provider, and let onSaveCard save the card there. Never send, store or log a card number.",
    "The example shows a failed payment. Leave out problem when the last payment worked.",
    "All amounts are whole numbers in cents. Do not pass 12.5 for $12.50, pass 1250.",
    "next.lines are without tax. The tax is added here with taxRate. If your server already knows the total, show that number instead, so both always agree.",
    "The amount that is not paid comes from the invoice that problem.invoice names, so that number has to be in invoices.",
    "onPay has to charge the card on your server, and throw when it is declined. The page only says paid after it is done.",
    "Give each invoice the address of its real PDF in file. In the example they are small text files.",
    "After a payment, load the invoices again and pass them. A new card from outside replaces the one that was added here.",
  ],
  related: ["card-fields", "usage-billing", "plan-comparison", "checkout", "table", "alert", "seat-manager", "spend-alert", "wallet"],
};
