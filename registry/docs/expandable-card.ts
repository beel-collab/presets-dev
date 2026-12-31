import type { ComponentDocs } from "./types";

export const expandableCard: ComponentDocs = {
  name: "expandable-card",
  whenToUse: [
    "Short stories, news or projects that people look into one after another without losing their place.",
    "A card whose picture and title are also the start of the full text.",
  ],
  whenNotToUse: [
    "A few more lines of the same text. Use expandable text.",
    "A form or a question. Use a dialog.",
    "A long article that people find by search. Give it a page, and link to it.",
  ],
  examples: [
    { title: "Stories", description: "The card grows into its story and goes back to its place.", file: "examples/expandable-card/basic.tsx" },
    { title: "With an address, without a picture", description: "The address changes while the note is open, so people can share it.", file: "examples/expandable-card/address.tsx" },
  ],
  parts: [
    {
      name: "ExpandableCard",
      description: "The card and its story.",
      props: [
        { name: "title", type: "string", description: "Required. It moves from the card into the story." },
        { name: "children", type: "ReactNode", description: "Required. The story. Paragraphs already get their space and size." },
        { name: "note", type: "ReactNode", description: "A small line under the title." },
        { name: "picture", type: "ReactNode", description: "An img or a video. It fills a 16:9 box in the card and in the story, so give it about 1400 pixels." },
        { name: "href", type: "string", description: "The address of the story, when it has a page of its own. It is shown while the story is open, and it opens in a new tab with Ctrl or Cmd." },
        { name: "onOpenChange", type: "(open: boolean) => void", description: "Called when it opens and when it is closed again." },
        { name: "closeLabel", type: "string", default: '"Close"', description: "The name of the X for screen readers." },
      ],
    },
  ],
  keyboard: [
    { keys: "Enter", action: "Opens the story of the card." },
    { keys: "Up / Down", action: "Scrolls the story." },
    { keys: "Esc", action: "Goes back to the card." },
  ],
  accessibility: [
    "The story is a dialog. The focus goes into it, stays there, and returns to the card.",
    "The whole card can be pressed, but only its title is read as the link.",
    "The back button of the browser closes the story and stays on the page.",
    "With reduced motion the story appears at once.",
  ],
  aiNotes: [
    "Do not wrap the card in a link. Pass href.",
    "Only pass href when that page really exists. People can open it in a new tab or reload it.",
    "Do not repeat the title or the picture at the start of children. Both are already there.",
    "Do not control it from outside, it has no open prop. It follows the browser history, so the back button works.",
    "Keep the title to one or two lines. The same words stand in the card and in the story.",
  ],
  related: ["card", "dialog", "expandable-text", "photo-viewer"],
};
