import type { ComponentDocs } from "./types";

export const contact: ComponentDocs = {
  name: "contact",
  whenToUse: [
    "Letting people ask a question before they buy.",
    "A request with a few facts, such as the day and the number of guests for an event.",
  ],
  whenNotToUse: [
    "Help for signed-in customers, where you already know their name and email.",
    "When nobody reads the messages. Show an email address.",
  ],
  examples: [
    { title: "Contact", description: "Send a message to see what comes after. The example sends nothing.", file: "examples/contact/basic.tsx" },
    { title: "With your own questions", description: "Here for a private dinner: the day and how many guests. The ground follows your color.", file: "examples/contact/questions.tsx" },
    { title: "Channels", description: "Email, chat and phone, each with how long it takes.", file: "examples/contact/channels.tsx" },
    { title: "Offices", description: "The time is the real one in each city.", file: "examples/contact/offices.tsx" },
  ],
  parts: [
    {
      name: "Contact",
      props: [
        { name: "onSend", type: "(message: ContactMessage) => Promise<string | null | void>", description: "Gets { name, email, message, answers }. Return a message to show an error, or nothing when it was sent. When it throws, a general error shows." },
        { name: "title", type: "string", default: '"Talk to us"', description: "The heading." },
        { name: "text", type: "string", description: "What people can ask, and when you reply." },
        { name: "email", type: "string", description: "Your address, for people who like to write from their own mailbox." },
        { name: "children", type: "ReactNode", description: "Fields of your own before the message, each in a Field with a name. Their values come in answers." },
        { name: "color", type: '"brand" | "gray" | "teal"', default: '"brand"', description: "The ground behind the form. brand is a soft shade of your primary color." },
      ],
    },
    {
      name: "ContactChannels",
      description: "The ways to reach you, side by side. In contact-channels.tsx.",
      props: [
        { name: "channels", type: "ContactChannel[]", description: "Two to four. Each has title, text, icon, href and label, and may have a note such as how long an answer takes." },
        { name: "title", type: "string", description: "The heading." },
        { name: "text", type: "ReactNode", description: "A sentence below it." },
        { name: "id", type: "string", default: '"contact"', description: "For links to this part of the page." },
      ],
    },
    {
      name: "ContactOffices",
      description: "Where you are, with the time there now. In contact-offices.tsx.",
      props: [
        { name: "offices", type: "Office[]", description: "Each has city, address (one line per entry) and timeZone, and may have hours, phone, map and picture. hours is 9 to 17 from Monday to Friday without your own." },
        { name: "title", type: "string", description: "The heading." },
        { name: "text", type: "ReactNode", description: "A sentence below it." },
        { name: "id", type: "string", default: '"offices"', description: "For links to this part of the page." },
      ],
    },
  ],
  keyboard: [
    { keys: "Tab", action: "Moves through the fields and button." },
    { keys: "Enter", action: "Submits the form from Name or Email. In Message, it starts a new line." },
  ],
  accessibility: [
    "A whole channel card can be pressed, and there is one link in it, named by its own words.",
    "Open or closed is written next to the dot, not only shown by its color.",
    "For empty or wrong fields, focus moves to the first one.",
    "Errors are read out by screen readers. After sending, focus moves to the “Message sent” note.",
    "While sending, the button keeps focus and cannot be pressed twice.",
  ],
  aiNotes: [
    "Connect onSend to the project's own server or email service. Keep keys on the server, never in the browser.",
    "Check the values again on the server, and limit how often one person can send.",
    "Pass a real email and a reply time you keep.",
    "ContactOffices does not know public holidays. Leave the phone number out when nobody picks up.",
    "The streets in the example are not real. Use yours.",
    "If sending fails, what people typed stays in the form. Keep it that way.",
  ],
  related: ["field", "textarea", "faq", "newsletter"],
};
