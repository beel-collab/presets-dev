import type { ComponentDocs } from "./types";

export const booking: ComponentDocs = {
  name: "booking",
  whenToUse: [
    "Booking a class, a tour or a workshop with a limited number of places.",
    "A table in a restaurant, with nothing to pay before the meal.",
    "An appointment for one person, such as a haircut or a repair, with or without paying first.",
  ],
  whenNotToUse: [
    "Things that get delivered. Use checkout.",
    "Places with a number, such as in a theater. Use a seat map.",
    "A stay over several nights. Use a date picker with a range.",
    "A time that suits a whole team. Use the meeting finder.",
  ],
  examples: [
    { title: "A class", description: "Change the number of people and see which days still have room. On Tuesday, January 12, somebody is always faster than you. The card 4242 4242 4242 4242 works.", file: "examples/booking/basic.tsx" },
    { title: "An appointment", description: "For one person, paid later, with a field of your own.", file: "examples/booking/appointment.tsx" },
    { title: "A table", description: "Starts with two people, and says when they pay.", file: "examples/booking/table.tsx" },
  ],
  parts: [
    {
      name: "Booking",
      props: [
        { name: "choices", type: "BookingChoice[]", description: "Leave it out while you load. What people can book: id, name, detail, price for one person with tax in the smallest unit, and src for a wide picture. For 0 it says what is in free." },
        { name: "times", type: "BookingTime[]", description: "Leave it out while you load. id, choice, start and end such as 2026-12-31T18:00 in the time of the place, left for the free places, and detail for something about this time, such as who teaches." },
        { name: "onBook", type: "(order: BookingOrder) => Promise<{ number: string; sent?: boolean } | { left: number }>", description: "Books and charges. Give back the number of the booking, with sent: true when you sent an email. Or give back how many places are left when it did not fit any more. Throw an error when it did not work." },
        { name: "onSaveCard", type: "(fields: HTMLElement) => Promise<SavedCard>", description: "Saves the card at your payment provider and gives back its id. Throw an error when the card is declined. Without it, people pay when they come." },
        { name: "defaultChoice", type: "string", description: "The id that is chosen at the start, such as the one in the link people pressed." },
        { name: "defaultTime", type: "string", description: "The id of the time that is chosen at the start. Its choice and day come with it." },
        { name: "defaultPeople", type: "number", default: "1", description: "How many people it starts with, such as 2 for a table." },
        { name: "free", type: "string", default: '"Free"', description: "What it says in place of a price of 0, such as “Pay after dinner”." },
        { name: "most", type: "number", default: "8", description: "The most people in one booking. With 1, nobody is asked how many come." },
        { name: "where", type: "string", description: "The place, with the city. All times are in the time of this place." },
        { name: "title", type: "string", default: '"What would you like to book?"', description: "The question above the choices." },
        { name: "children", type: "ReactNode", description: "Fields of your own after the email, each in a Field with a name. Their values come in answers." },
        { name: "after", type: "ReactNode", description: "Shown after booking, such as what to bring." },
        { name: "currency", type: "string", default: '"USD"', description: "Three letters. It also decides how many decimals there are." },
        { name: "locale", type: "string", default: '"en-US"', description: "The language for money, days and times." },
        { name: "loading", type: "boolean", default: "false", description: "Shows gray shapes, also when choices or times are missing." },
      ],
    },
  ],
  keyboard: [
    { keys: "Tab", action: "Goes from one question to the next." },
    { keys: "Arrow keys", action: "Choose another class, day or time. In the number: one more or one less." },
    { keys: "Enter", action: "In a field: books, when everything is filled in." },
  ],
  accessibility: [
    "Days are read with their full name, and full ones say so.",
    "When the time is missing or was just taken, the focus goes to the first free one, and the reason is read out.",
    "A declined card moves the focus to the card number. After booking, the focus goes to the title that says when to come.",
    "The day and time in the summary are read out when they change.",
  ],
  aiNotes: [
    "Check everything again on your server in one step: that the time exists, that there is room for people, and the total. Two people can press the button at the same moment. Give back left then, and the block tells people and keeps what they typed.",
    "Send only times that are still to come, from your server. start is text without a time zone, in the time of the place, so a visitor from somewhere else reads the right hour.",
    "No payment provider is connected. Card fields is only a stand-in for the fields of your provider.",
    "To come from a page with classes, link to /book?class=bowl and pass defaultChoice. For one certain time, link to /book?time=friday-18 and pass defaultTime.",
    "It says that the booking was sent by email only when onBook gives back sent: true. Do that only when your server really sent it.",
    "When people pay later, such as in a restaurant, use a price of 0 and say it in free, or it reads as if the meal costs nothing.",
    "With a header that stays on top, set --header-height in your CSS, such as 4rem on html. The summary and the message after booking then stay below it.",
    "Send new times after a booking. Everything else on the page stays.",
    "It has no page title. Put an <h1> above it.",
    "Ask only what you need. For one more question pass a Field as children, and read it in order.answers.",
  ],
  related: ["checkout", "card-fields", "calendar", "seat-map", "date-time-picker", "meeting-finder", "radio-cards"],
};
