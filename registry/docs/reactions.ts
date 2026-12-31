import type { ComponentDocs } from "./types";

export const reactions: ComponentDocs = {
  name: "reactions",
  whenToUse: ["Answering a message, a comment or a post in one press, where a written answer would be too much.", "Showing how a team feels about an update."],
  whenNotToUse: [
    "Asking if an AI answer was good. Use response feedback.",
    "A score for a product or a service. Use a rating.",
    "A vote that decides something. Use radio cards, so people see that it counts.",
  ],
  examples: [
    { title: "Basic", description: "Point at one to see who it was. Press yours to take it back.", file: "examples/reactions/basic.tsx" },
    { title: "Saved on a server", description: "This one cannot be saved, so it goes back.", file: "examples/reactions/saved.tsx" },
  ],
  parts: [
    {
      name: "Reactions",
      props: [
        { name: "value", type: "{ emoji, name, count, mine?, people? }[]", description: "The reactions, when you control them. count is everyone with you, mine is true when you chose it, people has a few names of others." },
        { name: "defaultValue", type: "Reaction[]", default: "[]", description: "The reactions at the start." },
        { name: "onValueChange", type: "(value, change: { emoji, name, added }) => void", description: "Called with the new list, and with what people just added or took away. Send change to your server, not the list." },
        { name: "quick", type: "{ emoji, name }[]", description: "The emoji to choose from first. Six fit on a phone." },
        { name: "...props", type: "div props", description: "Everything else is passed through." },
      ],
    },
  ],
  keyboard: [
    { keys: "Tab", action: "Moves through the reactions, then to “Add a reaction”." },
    { keys: "Enter or Space", action: "Adds your reaction, or takes it back." },
    { keys: "Esc", action: "Closes the choice of emoji and goes back to the button." },
  ],
  accessibility: [
    "Each reaction is a button that says its name, its number and whether you chose it.",
    "Your own have a border and bolder text, not only another color.",
    "The names of people are in a hint. Touch screens do not show it, so do not rely on it alone.",
  ],
  aiNotes: [
    "The list must hold only reactions with a count above 0. The empty place that stays for a moment after people take theirs back is drawn by the component.",
    "Do not put your own name in people. Set mine instead, and the hint says “you”.",
    "Changes from the server while people look are fine: pass a new value and the numbers roll.",
    "When saving fails, set the old value again and say so. The second example does it.",
  ],
  related: ["emoji-picker", "response-feedback", "rating", "chat-thread", "comments"],
};
