import type { ComponentDocs } from "./types";

export const newsletter: ComponentDocs = {
  name: "newsletter",
  fullPage: true,
  whenToUse: ["A part of a website where people sign up for a letter by email, when you want them to see what is in it first."],
  whenNotToUse: [
    "One next step without a form, such as starting for free. Use the call to action.",
    "Questions from visitors to you. Use contact.",
    "Signing in with a link by email. Use email link login.",
    "Which messages a customer gets from your product. Use notification settings.",
  ],
  examples: [
    {
      title: "Newsletter",
      description: "Choose what is in the letter and watch it change. Try known@, wrong@ and offline@example.com to see the other answers.",
      file: "examples/newsletter/basic.tsx",
    },
  ],
  parts: [
    {
      name: "Newsletter",
      props: [
        { name: "title", type: "string", description: "The headline, such as “Product news, by letter”." },
        { name: "text", type: "ReactNode", description: "What is in it, and who writes it." },
        { name: "note", type: "ReactNode", default: '"Each letter has a link to stop it."', description: "What you do with the address. Say only what is true." },
        { name: "topics", type: "Topic[]", description: "What people can choose: id, label, tint and icon. The types are in newsletter-letter.tsx." },
        { name: "rhythms", type: "Rhythm[]", description: "How often it comes, at least one: id, label, next (the day of the next letter) and issue, a letter you sent. With only one, there is nothing to choose." },
        { name: "onSubscribe", type: '(request: Request) => Promise<"sent" | "already" | "refused">', description: "Gets { email, topics, rhythm }, with ids. Say what happened, and throw an error when it did not work." },
        { name: "email", type: "string", default: '""', description: "Fills in the address, for example from an account." },
        { name: "confirmed", type: "boolean", default: "false", description: "Set it on the page that opens from the confirmation email. It then says that people are on the list." },
        { name: "className", type: "string", description: "Changes the look of the section." },
      ],
    },
  ],
  keyboard: [
    { keys: "Left and Right", action: "Moves between the topics, and changes how often." },
    { keys: "Space or Enter on a topic", action: "Takes it into the letter or out of it." },
    { keys: "Enter in the address", action: "Sends it." },
  ],
  accessibility: [
    "After sending, the focus goes to the title, which says what happened. When the address is refused, the focus goes back to the field.",
    "Every mistake is said in words next to its field and read out.",
    "The letter is an article with headings. The stamp and the postmark are hidden from screen readers.",
    "With less motion, parts of the letter come and go at once.",
  ],
  aiNotes: [
    "onSubscribe has to call your server. It is the only thing that decides what the page says next.",
    "Do not add people to the list when they press the button. Send an email with a link first, and add them when they open it. Then show this block with confirmed on that page.",
    "The answer already tells anyone who types an address that it is on your list. If that is private, always answer sent, and put the link to the settings in the email instead.",
    "The issue in each rhythm has to be a letter you really sent. A topic that is not in it is left out of the letter.",
    "next in a rhythm is the day of the next letter. Work it out on your server, so it is never in the past.",
    "On the server, check the address again, slow down many requests from one place, and keep when and where people said yes.",
  ],
  related: ["cta", "contact", "email-link-login", "notification-settings"],
};
