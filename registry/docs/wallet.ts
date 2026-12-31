import type { ComponentDocs } from "./types";

export const wallet: ComponentDocs = {
  name: "wallet",
  whenToUse: [
    "An app where people keep money: a wallet, a gift balance, or what a marketplace owes its sellers.",
    "Adding money, sending it and paying it out, with a clear answer to how much people can use right now.",
  ],
  whenNotToUse: [
    "Paying for a subscription, with its card and invoices. Use the billing overview.",
    "Buying and selling shares. Use the trading screen.",
    "Paying for things in a shop. Use checkout.",
    "Only a field for an amount. Use a money input.",
    "Only choosing a payment card. Use a credit card stack.",
  ],
  examples: [
    {
      title: "Wallet",
      description: "Pull another card up, then add money. From a card it is there right away and costs a fee. From the account it is free and takes until Monday.",
      file: "examples/wallet/basic.tsx",
    },
  ],
  parts: [
    {
      name: "Wallet",
      props: [
        { name: "methods", type: "PayMethod[]", description: "Leave it out while you load. Cards and accounts: name, kind, last4, the work days that money takes, and the fee for adding money in hundredths of a percent. The last one stands in front and is chosen first." },
        { name: "people", type: "{ id: string; name: string }[]", description: "Leave it out while you load. People you can send money to." },
        { name: "opening", type: "number", description: "Leave it out while you load. What was in the wallet before the oldest entry, in the smallest unit, such as cents." },
        { name: "entries", type: "WalletEntry[]", description: "Leave it out while you load. What went in and out, the newest first. Money that goes out is below zero. The status is done, pending or back, and pending ones have the day in by." },
        { name: "today", type: "string", description: 'The day of today, such as "2026-12-23".' },
        { name: "onMove", type: "(move: WalletMove) => Promise<string | void>", description: "Adds, sends or pays out, with the amount, the fee, and the id of the card, account or person. Give back the id of the new entry, so people can stop it. Throw an error when no money has moved." },
        { name: "onStop", type: "(id: string) => Promise<unknown>", description: "Stops money that is on its way out. Throw an error when it is too late. Without it, nothing can be stopped." },
        { name: "addHref", type: "string", description: "Where people add a card or an account." },
        { name: "currency", type: "string", default: '"USD"', description: "Three letters. It also decides how many decimals there are." },
        { name: "locale", type: "string", default: '"en-US"', description: "The language for money and dates." },
        { name: "loading", type: "boolean", default: "false", description: "Shows gray shapes, also when methods, people, opening or entries are missing." },
      ],
    },
    { name: "getBalance, balanceOn, feeOn and addWorkDays", description: "In wallet-sums.ts. All sums, in whole cents. Use the same rules on your server." },
  ],
  keyboard: [
    { keys: "Tab", action: "Goes to the link for a new card, the cards, the buttons and the list." },
    { keys: "Arrow keys", action: "On the cards: chooses the one above or below." },
    { keys: "Enter", action: "In the amount: does the same as the button under it." },
  ],
  accessibility: [
    "The cards are a group of radio buttons with the name and the last digits.",
    "What happened is said in a sentence that is also read out, such as the day on which money can be used.",
    "Opening a form puts the focus on its title and not in a field. Closing it puts the focus back on the button.",
    "Money that goes in has a plus, and money that goes out has a minus. Color is only extra.",
  ],
  aiNotes: [
    "onMove and onStop have to move the money on your server. The wallet shows the new entry only after they are done.",
    "Work out today on your server. The days on which money is there depend on it.",
    "Never add up the balance only in the browser. Check on your server that there is enough money, at the moment it goes out, and use a key so that a request that is sent twice moves money once.",
    "Pending money in is not part of what people can use. Pending money out is taken off at once. Keep it that way, or people spend money twice.",
    "After a move, the page adds an entry. Give back its real id from onMove, or load the entries again: without the real id, a payout has no button to stop it.",
    "addWorkDays leaves out weekends but no holidays. Send the day from your bank when you have it.",
    "Money is paid out only to methods with the kind account. Change isUsable if cards can get money too.",
    "Do not show the full number of a card or account, and do not send it to the browser.",
  ],
  related: ["billing-overview", "checkout", "trading", "money-input", "invoices", "credit-card-stack"],
};
