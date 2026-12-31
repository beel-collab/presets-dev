import type { ComponentDocs } from "./types";

export const carousel: ComponentDocs = {
  name: "carousel",
  whenToUse: ["A few pictures or cards that would take too much room below each other.", "A row of cards where people only need some of them."],
  whenNotToUse: ["Something everyone must see. Most people only see the first slide.", "Things to compare. Show them next to each other.", "A few views of the same thing. Use tabs.", "Only pictures, with one in front. Use cover-flow."],
  examples: [
    { title: "Photos", description: "Drag, throw, scroll or use the buttons.", file: "examples/carousel/basic.tsx" },
    { title: "Many small cards", description: "With more than eight places, a line shows how far you are.", file: "examples/carousel/cards.tsx" },
  ],
  parts: [
    {
      name: "Carousel",
      props: [
        { name: "label", type: "string", description: "What the slides are, such as \"Customer stories\". Needed for screen readers." },
        { name: "children", type: "ReactNode", description: "The slides. Each child is one slide." },
        { name: "slideClassName", type: "string", default: '"w-[85%]"', description: "How wide a slide is. Leave room for a part of the next one. The slide at the start has data-current, for what only that one shows." },
        { name: "className", type: "string", description: "Changes the outer box. Give it the same round corners as your slides, such as rounded-3xl. Then the slide that is cut at the edge has round corners too." },
      ],
    },
  ],
  keyboard: [
    { keys: "Tab", action: "Moves to the slides, then what is in them, then the dots and buttons." },
    { keys: "Left / Right arrow", action: "Moves by one slide while the slides have focus." },
    { keys: "Home / End", action: "Moves to the first or last slide." },
  ],
  accessibility: [
    "Every slide says its place, such as 2 of 4. The place is announced when it changes.",
    "It never moves by itself.",
    "All slides stay on the page. When focus moves into a slide out of view, it scrolls in.",
  ],
  aiNotes: [
    "Each direct child is one slide. Pass a list, not one Fragment around all of them.",
    "Set the width with slideClassName, not on the child. The child fills its slide.",
    "To show words only on the slide at the start, use in-data-current:opacity-100 inside the slide. Screen readers still find the words of the others.",
    "Do not add a timer that moves the slides.",
    "The dots and buttons go away when everything fits. There are fewer dots than slides when the last few slides fit together.",
    "Give pictures a fixed shape, such as aspect-video, so nothing jumps while they load.",
    "It goes from left to right. For languages from right to left it needs changes.",
  ],
  related: ["cover-flow", "tabs", "card", "pagination", "photo-viewer", "product-viewer"],
};
