import type { ComponentDocs } from "./types";

export const orderTracking: ComponentDocs = {
  name: "order-tracking",
  whenToUse: ["The page behind the link in a delivery email.", "Shops that want to solve a late parcel without a phone call."],
  whenNotToUse: ["Paying for an order. Use checkout.", "The steps of a form or a setup. Use a stepper.", "A long history of events with people in it. Use a timeline."],
  examples: [
    {
      title: "Order tracking",
      description: "The parcel is two days late. Choose what you would like instead of waiting.",
      file: "examples/order-tracking/basic.tsx",
    },
  ],
  parts: [
    {
      name: "OrderTracking",
      props: [
        { name: "order", type: "TrackedOrder", description: "Leave it out while you load. The number, the items, the day you said, the day it comes now, the stops, what you can offer when it is late, and in solved what people chose before." },
        { name: "onSolve", type: '(choice: "wait" | "again" | "money") => Promise<unknown>', description: "Sends a new parcel or the money. It is never called with wait, because waiting needs no press. Throw an error when it did not work." },
        { name: "onPlaceChange", type: "(place: string) => Promise<unknown>", description: "Saves where the driver leaves the parcel. Throw an error, and the old place comes back. Without it, people cannot change the place." },
        { name: "currency", type: "string", default: '"USD"', description: "Three letters. It also decides how many decimals there are." },
        { name: "locale", type: "string", default: '"en-US"', description: "The language for money, dates and times." },
        { name: "loading", type: "boolean", default: "false", description: "Shows gray shapes, also when the order is missing." },
        { name: "failed", type: "boolean", default: "false", description: "Says that loading did not work." },
        { name: "onRetry", type: "() => void", description: "Adds a button to try again when loading failed." },
      ],
    },
  ],
  keyboard: [
    { keys: "Arrow keys", action: "In the choices for a late parcel: choose another one. Nothing is sent until people press the button." },
    { keys: "Tab", action: "Moves through the choices, the place to leave it, and the parcel number." },
  ],
  accessibility: [
    "The stops are an ordered list. The last stop the parcel reached is marked as the current one, and stops to come say Not yet.",
    "After choosing a new parcel or the money, the focus goes to the title, which says what happens now.",
    "Late is said in words, with the first day crossed out. No color is needed to see it.",
  ],
  aiNotes: [
    "onSolve has to send the parcel or the money from your server. The page says so only after it is done.",
    "After people chose a new parcel or the money, give order.solved the next time, or the page asks them again.",
    "The parcel is late when expected is after promised, or when expected is null. The choices only show then. Keep promised as the day you said first, do not move it.",
    "A stop counts as reached when it has at. The parcel has arrived when the last stop has it.",
    "The times in at are written as they are, in the time of that place. Do not pass times in UTC.",
    "In the order, refundOn, refundNote and returnNote are promises: the day you pay back by yourself, how the money comes, and what to do with a parcel that comes twice. Leave out what your shop does not do.",
    "The money back is all items and the delivery, added up here in cents. Check the amount on your server.",
    "Load the order again now and then, for example each time people come back to the tab. The block does not ask for news by itself.",
  ],
  related: ["checkout", "timeline", "stepper", "billing-overview", "order-summary"],
};
