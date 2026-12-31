import type { ComponentDocs } from "./types";

export const seatMap: ComponentDocs = {
  name: "seat-map",
  whenToUse: ["Selling places that have a number: a theatre, a cinema, a train, a bus or a flight.", "Groups who want to sit side by side, without searching the map for it."],
  whenNotToUse: [
    "Tickets without a fixed place. Use a quantity stepper in the product page.",
    "Paying. Send people on to checkout, and show what they bought with order summary.",
    "Paid seats of a software plan. Use seat manager.",
  ],
  examples: [
    {
      title: "Seat map",
      description: "Move over the seats and look at the stage from there. Change the number of people, or press Show other seats.",
      file: "examples/seat-map/basic.tsx",
    },
  ],
  parts: [
    {
      name: "SeatMap",
      props: [
        { name: "event", type: "SeatEvent", description: "Leave it out while you load. The title, start, place, areas with a price and a color, and the rows from the front to the back. curve bends the rows around a stage. letters names the seats A, B, C instead of 1, 2, 3." },
        { name: "people", type: "number", default: "2", description: "How many seats people look for when it opens. The best ones are already chosen then." },
        { name: "most", type: "number", default: "8", description: "The most seats in one order." },
        { name: "onHold", type: "(seats: string[]) => Promise<HoldAnswer>", description: "Keeps the seats for some minutes. Give back an id and until, or taken with the seats somebody else got first. Throw an error when it did not work." },
        { name: "onRelease", type: "(hold: string) => Promise<unknown>", description: "Called when people press Change seats, so others can have the seats at once. Throw when it did not work: then people read that the seats stay held until the time is over." },
        { name: "checkoutHref", type: "(hold: string) => string", description: "Where people pay, made from the id of the hold." },
        { name: "currency", type: "string", default: '"USD"', description: "Three letters. It also decides how many decimals there are." },
        { name: "locale", type: "string", default: '"en-US"', description: "The language for money, dates and numbers." },
        { name: "loading", type: "boolean", default: "false", description: "Shows gray shapes, also when event is missing." },
      ],
    },
    { name: "SeatRow", description: "One row as a short text, such as \"ooxx_xxooooxx_oooo\": o is free, x is taken, w is a free wheelchair place, _ is an aisle." },
    { name: "findTogether", description: "In seat-map-find.ts. The best places for a group, best first. It also works on your server." },
  ],
  keyboard: [
    { keys: "Arrow keys", action: "On the map: go to the next free seat in that direction. Taken seats are skipped." },
    { keys: "Enter or Space", action: "Takes this seat, and free ones beside it for the rest of the group. On a chosen seat, it gives that one back." },
    { keys: "Home and End", action: "First and last free seat of the row. With Ctrl, of the whole room." },
    { keys: "Tab", action: "Moves between the number of people, the prices, the map, and the chosen seats. The map is one stop." },
  ],
  accessibility: [
    "The map is a grid with rows. Each seat says its row, number, area, price, and whether it is by the aisle, a wheelchair place or taken.",
    "Nobody needs the map: choosing the number of people and a price picks seats, and what was picked is read out.",
    "Taken seats are smaller and have no back. Chosen seats are dark and show their number, so color is not needed.",
    "On a phone, seats would be too small to hit. The map opens larger, at the seats people have, and they move it with a finger. The round button shows all seats.",
    "After holding or changing seats, the focus goes to the line that names the seats. When one minute is left, it is read out once.",
    "The view from the seat is only a picture and hidden from screen readers.",
  ],
  aiNotes: [
    "The server decides who gets a seat. Answer with taken when a seat is gone, and the map removes it and says so. Work out the price again on your server.",
    "Seat ids are the row name and the number, such as F-8. Seats are counted from the left, and _ does not count. If your numbers go another way, change placeSeats.",
    "until is a time like Date.now(). The server must free the seats at that time by itself. The countdown is only for people.",
    "For a train, a bus or a plane, leave out curve and pass letters, such as [\"A\", \"B\", \"C\", \"D\"] with rows like \"ox_oo\". The view from the seat is only shown in a room with a curve.",
    "The view from the seat shows an empty stage, to compare how far away the seats are. When you have photos of the room, show one for each area instead of SeatView.",
    "The finder never gives a wheelchair place to people who did not press it, and avoids leaving one seat alone. If your house has other rules, change findTogether.",
    "When you load the event again, pass it. New rows replace what is taken, and people keep the seats that are still free.",
  ],
  related: ["checkout", "order-summary", "product-page", "seat-manager"],
};
