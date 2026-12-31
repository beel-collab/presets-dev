import type { ComponentDocs } from "./types";

export const seatManager: ComponentDocs = {
  name: "seat-manager",
  whenToUse: ["A plan that is paid for each person, where somebody decides who has a paid seat.", "Showing what one more or one less seat costs, today and on the next bill, before people agree to it."],
  whenNotToUse: [
    "Roles, and removing people from the workspace. Use members.",
    "Sending invites. Use invite people, and send people here when all seats are taken.",
    "Going to another plan. Use plan comparison.",
    "The whole bill, the card and the invoices. Use the billing overview.",
  ],
  examples: [
    {
      title: "Seat manager",
      description: "Give Tomas Berg the free seat, then give one to the next person. Or lower the number and see who loses a seat.",
      file: "examples/seat-manager/basic.tsx",
    },
  ],
  parts: [
    {
      name: "SeatManager",
      props: [
        { name: "people", type: "SeatPerson[]", description: "Leave it out while you load. Everyone, in the order in which they got their seat: id, email, name, hasSeat, and owner, you, src and invited when you have them. Without a name, the invite is not accepted yet." },
        { name: "seats", type: "number", description: "Leave it out while you load. How many seats are paid until the next payment." },
        { name: "nextSeats", type: "number", default: "the same as seats", description: "How many there are from the next payment on, when people chose fewer before." },
        { name: "bill", type: "SeatBill", description: "Leave it out while you load. The price of one seat without tax, the period, the first and last day of the time that is paid, the other lines of the next bill, and the tax rate in hundredths of a percent." },
        { name: "today", type: "string", description: 'The day of today, such as "2026-12-23". It decides what a new seat costs until the next payment.' },
        { name: "taxName", type: "string", default: '"VAT"', description: "What the tax is called." },
        { name: "card", type: "string", description: "The last four digits of the card that is charged. Without it, the card is not named." },
        { name: "billingHref", type: "string", description: "Where people use another card after a payment failed." },
        { name: "onChangeSeats", type: "(change: SeatChange) => Promise<unknown>", description: "Changes the number of seats, with the amount of today, the day it starts, and in giveTo the person who gets a new seat. Throw an error when it did not work." },
        { name: "onMoveSeat", type: "(person: string, hasSeat: boolean) => Promise<unknown>", description: "Gives a free seat to a person, or takes it back. Undo calls it too. Throw an error when it did not work." },
        { name: "currency", type: "string", default: '"USD"', description: "Three letters. It also decides how many decimals there are." },
        { name: "locale", type: "string", default: '"en-US"', description: "The language for money, numbers and dates." },
        { name: "loading", type: "boolean", default: "false", description: "Shows gray shapes, also when people, seats or bill are missing." },
      ],
    },
    { name: "getSeatChange and nextBill", description: "In seat-manager-sums.ts. All sums, in whole cents. Use the same rule on your server." },
  ],
  keyboard: [
    { keys: "Tab", action: "Moves through the number of seats, the buttons for the price, and the button of each person." },
    { keys: "Arrow up and down", action: "In the number: one seat more or less. Nothing is charged until people press the button." },
    { keys: "Enter on Undo", action: "Gives the seat back. After taking one back, the focus is already there." },
  ],
  accessibility: [
    "The circles are only a picture. The number of free seats is in the text, and it is read out when it changes. The lists say who has a seat.",
    "After a change of the number, the focus goes to the title of the price, and what was paid is read out.",
    "After taking a seat back, the focus goes to Undo. After giving one, it goes to the button in the new place of that person.",
    "The time for undo stops while the pointer or the keyboard focus is on it.",
  ],
  aiNotes: [
    "onChangeSeats has to charge the card and change the seats on your server. The page says what was paid only after it is done. A seat that is given or taken back shows at once, and goes back when onMoveSeat throws.",
    "Work out today on your server. What a new seat costs depends on it.",
    "The rule: more seats start today and cost only the days until the next payment. Fewer seats start on the next payment, and nothing is paid back. If you pay money back, change getSeatChange and the words.",
    "Your payment provider may count in seconds and not in days, so its amount can differ by some cents. Ask it for the real amount and show that, or use the same rule on your server.",
    "With more people than seats, nobody loses anything today. On the day of the next payment, the last ones in people lose their seat, and never the owner. Your server has to do this with the same order.",
    "When all seats are taken, Give a seat asks to pay for one more. Then onChangeSeats gets giveTo: add the seat and give it to that person in one step.",
    "Invited people can hold a seat. Count them on the server too, and free the seat when an invite is taken back.",
    "Write what people without a seat can still do in withoutSeat at the top of the file.",
    "When people or seats change on your server, pass the new ones. They replace the list.",
    "The rows for undo come from members-row.tsx. If members is already in the project, keep one copy.",
  ],
  related: ["members", "invite-people", "billing-overview", "plan-comparison", "upgrade-prompt", "usage-meter"],
};
