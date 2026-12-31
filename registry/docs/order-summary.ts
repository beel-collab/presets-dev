import type { ComponentDocs } from "./types";

export const orderSummary: ComponentDocs = {
  name: "order-summary",
  whenToUse: [
    "The page after paying, and the page behind the link in the email about an order.",
    "Shops where people can still cancel one thing or change the address for a short time.",
  ],
  whenNotToUse: [
    "Before paying. Use checkout.",
    "Where the parcel is, and what to do when it is late. Use order tracking.",
    "Invoices that a company writes and sends. Use the invoices screen.",
    "Bills of a subscription. Use the billing overview.",
  ],
  examples: [
    {
      title: "Order summary",
      description: "Cancel the lamp, or two of the cups. The refund is printed on its own piece of paper under the receipt.",
      file: "examples/order-summary/basic.tsx",
    },
  ],
  parts: [
    {
      name: "OrderSummary",
      props: [
        { name: "order", type: "PlacedOrder", description: "Leave it out while you load. Number, day, email, items, code and percent of the discount, delivery with price and days, address, the last digits of the card, and in refunds what was cancelled before." },
        { name: "company", type: "string", description: "The name of the shop, on the receipt." },
        { name: "logo", type: "ReactNode", description: "Your logo, an svg or img. Without it, the name shows in words." },
        { name: "changeSeconds", type: "number", default: "0", description: "For how many seconds people can still change the order. With 0 it is too late." },
        { name: "lateNote", type: "string", default: '"This order can no longer be changed."', description: "What people read when it is too late to change the order, such as how to send things back." },
        { name: "refundNote", type: "string", description: "A line on the paper of a refund, such as when the money comes." },
        { name: "taxRate", type: "number", description: "The tax inside the prices, in hundredths of a percent, so 8.25% is 825." },
        { name: "onCancel", type: "(change: OrderChange) => Promise<unknown>", description: "Cancels items: the id and how many of each, and the refund that was shown. Throw an error when it did not work." },
        { name: "onAddress", type: "(address: OrderAddress) => Promise<unknown>", description: "Saves the new address. Throw an error when it did not work." },
        { name: "trackHref", type: "string", description: "Where people see where the parcel is. Without it, there is no link." },
        { name: "currency", type: "string", default: '"USD"', description: "Three letters. It also decides how many decimals there are." },
        { name: "locale", type: "string", default: '"en-US"', description: "The language for money and dates." },
        { name: "loading", type: "boolean", default: "false", description: "Shows gray shapes, also when the order is missing." },
      ],
    },
    { name: "addUpOrder", description: "In checkout-sums.ts, the same rule as in checkout. A refund is the order before minus the order after, so all refunds and the rest always add up to what was paid." },
  ],
  keyboard: [
    { keys: "Tab", action: "Goes through Print, the whole order, each item, the parcel and the address." },
    { keys: "Enter on Cancel", action: "Opens the question under the item. The focus goes to it." },
    { keys: "Arrow up and down", action: "In the number of a question: how many to cancel. The refund follows." },
    { keys: "Enter on Keep it", action: "Closes the question. The focus goes back to the button that opened it." },
  ],
  accessibility: [
    "After cancelling, the refund is read out, and the focus goes to the new piece of paper.",
    "The time is a timer, so screen readers do not read every second. When it ends while a question is open, the focus goes to the sentence that says so.",
    "Cancelled things have a line through them and the word Cancelled.",
    "Opening the address puts the focus on the title and not in a field, so no keyboard opens on a phone.",
  ],
  aiNotes: [
    "onCancel has to cancel on your server and pay the money back. The page shows the refund only after it is done.",
    "lateNote and refundNote are promises to the customer. Write what your shop really does, such as how to send things back and when the money comes.",
    "Send changeSeconds from your server, as the seconds that are left right now. Check the time again on the server, and throw an error when it is too late.",
    "Work out the refund again on your server with addUpOrder, and pay back that amount. Delivery is only paid back when everything is cancelled.",
    "Always give items as they were bought. What was cancelled before goes into order.refunds, so the receipt and the refunds are still there after a reload.",
    "Prices include tax. For prices without tax, change addUpOrder and the words.",
    "The country cannot be changed, because the delivery could then cost something else.",
    "Print gives only the papers. The rules for that are in order-summary-paper.tsx, and they hide the rest of your page.",
    "If checkout is already in the project, keep one copy of checkout-sums.ts and billing-money.ts.",
  ],
  related: ["checkout", "order-tracking", "invoices", "product-page"],
};
