import type { ComponentDocs } from "./types";

export const translateText: ComponentDocs = {
  name: "translate-text",
  whenToUse: ["Messages, reviews and comments from people who write in another language.", "Any place where the original has to stay one press away."],
  whenNotToUse: ["The words of your own app. Translate those before you ship.", "Whole documents where people compare line by line."],
  examples: [
    { title: "Messages", description: "One is translated already, the other waits. Choose Arabic to see it start on the right, or switch to “It fails” before you translate.", file: "examples/translate-text/basic.tsx" },
    { title: "On a plain text", description: "Your server finds the language. The first try fails, and nothing gets lost.", file: "examples/translate-text/failed.tsx" },
  ],
  parts: [
    {
      name: "TranslateText",
      props: [
        { name: "text", type: "string", description: "What the person wrote." },
        { name: "to", type: "string", description: "The language people read, such as “en”." },
        { name: "translate", type: "({ text, to, signal }) => Promise<string | { text, from }>", description: "Translates the text. Give back from when your server found the language. Throw an error when it did not work." },
        { name: "from", type: "string", description: "The language of the text, such as “pt”, when you know it." },
        { name: "translation", type: "string", description: "The translation into to, when you have it already. It shows at once." },
        { name: "languages", type: "string[]", description: "Other languages people can choose. Without them there is no choice." },
        { name: "onLanguageChange", type: "(language: string) => void", description: "Called when people choose another language, so you can remember it." },
        { name: "renderText", type: "(text: string) => ReactNode", description: "Draws the text, for example as markdown." },
        { name: "locale", type: "string", default: '"en-US"', description: "For the names of the languages." },
        { name: "...props", type: 'ComponentProps<"div">', description: "Everything else is passed through." },
      ],
    },
  ],
  keyboard: [
    { keys: "Enter or Space", action: "Presses the button, or opens the languages." },
    { keys: "Up and Down", action: "Move through the languages." },
  ],
  accessibility: [
    "The text carries its language, so screen readers use the right voice, and its direction, also for Arabic and Hebrew.",
    "It is announced when a translation is on its way, there, or failed.",
    "Languages have names, not flags, because a flag is a country.",
  ],
  aiNotes: [
    "Languages are codes such as pt, zh-Hant or ar. The component writes their names.",
    "Keep translations on your server. Here they are only remembered until the page closes.",
    "Pass signal to fetch, so an old request stops when people choose another language.",
    "Do not swap text for the translation yourself. Then the original is gone and the button does nothing.",
    "In a list, save the choice from onLanguageChange and give it to all messages as to, with a new key.",
  ],
  related: ["message", "chat-thread", "comments", "ai-writer"],
};
