import type { ComponentDocs } from "./types";

export const hoverCard: ComponentDocs = {
  name: "hover-card",
  whenToUse: ["A look at a person or page behind a link, without going there.", "Several such links in one text or list."],
  whenNotToUse: [
    "Naming an icon. Use a tooltip.",
    "Buttons, fields or anything people must read. Phones and screen readers do not show it. Use a popover.",
  ],
  examples: [
    { title: "People and pages", description: "Point at one name, then move to the next. The card follows.", file: "examples/hover-card/people.tsx" },
    { title: "Loaded when it opens", file: "examples/hover-card/loading.tsx" },
  ],
  parts: [
    {
      name: "HoverCard",
      description: "Goes around the text or list with the links. They share one card, which moves between them.",
      props: [
        { name: "side", type: '"top" | "right" | "bottom" | "left"', default: '"top"', description: "Where the card opens. It flips when there is no room. Above keeps the next lines free. Use bottom when the line above matters, such as the name of who wrote a comment." },
        { name: "align", type: '"start" | "center" | "end"', default: '"start"', description: "How it lines up with the link." },
        { name: "className", type: "string", description: "For the card. Use it to change the width, which is 18rem." },
        { name: "onOpenChange", type: "(open: boolean) => void", description: "Called when the card opens or closes." },
      ],
    },
    {
      name: "HoverCardTrigger",
      description: "A link with a preview.",
      props: [
        { name: "card", type: "ReactNode", description: "What the card shows for this link. It is not rendered until the card opens." },
        { name: "href", type: "string", description: "Where the link goes." },
        { name: "render", type: "ReactElement", description: "Your own link component, such as <Link />." },
        { name: "delay", type: "number", default: "500", description: "How long the mouse has to stay before the card opens, in milliseconds. The next link opens at once." },
        { name: "closeDelay", type: "number", default: "200", description: "How long the card stays after the mouse leaves." },
      ],
    },
  ],
  keyboard: [
    { keys: "Tab", action: "Moves to a link. Its card opens after the same wait." },
    { keys: "Esc", action: "Closes the card. Focus stays on the link." },
    { keys: "Enter", action: "Follows the link." },
  ],
  accessibility: [
    "The trigger is a real link, so everyone can reach the full page.",
    "The mouse can move into the card without closing it.",
    "Screen readers get the link only. The card is an extra for people who see it.",
  ],
  aiNotes: [
    "Show what helps people decide what to do next: who it is, what to ask them, and if they are there now. Two or three facts are enough.",
    "Put one HoverCard around the whole text or list, not one around each link.",
    "Everything in the card must also be on the page the link goes to. On touch screens the card never opens.",
    "Do not put buttons or links in the card. The keyboard cannot reach them.",
    "Card content mounts when the card opens, so a component in it can load its own data. Give the loading state the same height.",
    "In a Next.js app, use render={<Link href=\"...\" />} on HoverCardTrigger.",
  ],
  related: ["tooltip", "popover", "avatar"],
};
