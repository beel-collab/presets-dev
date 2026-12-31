import type { ComponentDocs } from "./types";

export const checkout: ComponentDocs = {
  name: "checkout",
  whenToUse: ["Paying for an order in a shop, all on one page.", "Orders that people get delivered or pick up."],
  whenNotToUse: ["Changing the plan of a subscription. Use plan comparison.", "Changing the card on file. Use billing overview.", "Showing where an order is after it is paid. Use order tracking.", "A class, a treatment or a tour, with a day and a time. Use booking."],
  examples: [
    {
      title: "Checkout",
      description: "Change the delivery or a number and see the button follow. The code WINTER10 and the card 4242 4242 4242 4242 work.",
      file: "examples/checkout/basic.tsx",
    },
  ],
  parts: [
    {
      name: "Checkout",
      props: [
        { name: "items", type: "OrderItem[]", description: "Leave it out while you load. What is in the order: id, name, detail, price for one with tax, count, the most people can have, and the address of a picture." },
        { name: "deliveries", type: "Delivery[]", description: "Leave it out while you load. The ways to get the order: id, name, price with tax, the first and the last day, and for picking it up also where. The first one is chosen." },
        { name: "taxRate", type: "number", description: "The tax inside the prices, in hundredths of a percent, so 8.25% is 825." },
        { name: "onSaveCard", type: "(fields: HTMLElement) => Promise<SavedCard>", description: "Saves the card at your payment provider and gives back its id. It gets the box with the card fields. Throw an error when the card is declined." },
        { name: "onOrder", type: "(order: Order) => Promise<{ number: string }>", description: "Charges the card and gives back the number of the order. Throw an error when it did not work." },
        { name: "onCheckCode", type: "(code: string) => Promise<OrderCode | null>", description: "Gives back the code and how many percent it takes off, or null when it does not work. Without it, nobody can add a code." },
        { name: "shopHref", type: "string", description: "Where people go from an empty order, and after paying." },
        { name: "currency", type: "string", default: '"USD"', description: "Three letters. It also decides how many decimals there are." },
        { name: "locale", type: "string", default: '"en-US"', description: "The language for money and dates." },
        { name: "loading", type: "boolean", default: "false", description: "Shows gray shapes for the order, also when items or deliveries are missing. People can already fill in the form." },
      ],
    },
  ],
  keyboard: [
    { keys: "Tab", action: "Moves through the form, then through the order." },
    { keys: "Arrow keys", action: "In the ways of delivery: choose another one. In a number: one more or one less." },
    { keys: "Enter", action: "In a field: pays, when everything is filled in." },
  ],
  accessibility: [
    "When something is missing, the focus goes to the first field with a problem, and the problem is read out with it.",
    "A declined card is read out, and the focus goes to the card number. After paying, the focus goes to the thank you title.",
    "All fields have the names that browsers know, so people can fill them in with one press.",
    "On a phone the order comes first on the screen but after the form for the Tab key.",
  ],
  aiNotes: [
    "No payment provider is connected. card-fields.tsx is only a stand-in: replace the whole file with the card fields of your provider, and let onSaveCard save the card there. Never send, store or log a card number or security code. onOrder gets only the id of the card.",
    "Never trust total, prices or the code from the browser. Your server has to add up the order again from the ids and counts, and refuse it when the total differs.",
    "Work out the days in deliveries from today on your server. Do not write fixed dates.",
    "The countries are a short list at the top of checkout.tsx. Change it to where you deliver.",
    "You can empty the cart as soon as the order is placed. The thank you page keeps what was bought.",
    "Prices include tax here. For tax on top, change addUpOrder in checkout-sums.ts, and the line under Total.",
    "In the example, a number that ends in 0002 is declined, such as 4000 0000 0000 0002.",
    "Give each order a key on your server that stops it from being charged twice when people try again after a network error.",
  ],
  related: ["booking", "card-fields", "order-tracking", "billing-overview", "radio-cards", "quantity-stepper", "field", "product-page", "product-list", "order-summary", "seat-map"],
};
