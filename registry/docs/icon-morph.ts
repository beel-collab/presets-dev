import type { ComponentDocs } from "./types";

export const iconMorph: ComponentDocs = {
  name: "icon-morph",
  whenToUse: [
    "One button that does two opposite things, such as play and pause.",
    "A button that opens and closes something, such as a menu.",
  ],
  whenNotToUse: [
    "Copying text. The copy button already has this icon.",
    "Showing that something is loading. Use the loading prop of the button.",
    "Two icons that are not a pair. Just change the icon.",
  ],
  examples: [
    { title: "Basic", description: "All ten pairs. They change once by themselves. Press one to change it again.", file: "examples/icon-morph/basic.tsx" },
    { title: "In a player", file: "examples/icon-morph/player.tsx" },
    { title: "Phone menu", file: "examples/icon-morph/menu.tsx" },
  ],
  parts: [
    {
      name: "IconMorph",
      description: "The icon. Put it inside a button.",
      props: [
        {
          name: "icon",
          type: '"menu" | "play" | "plus" | "chevron" | "copy" | "volume" | "sun" | "bell" | "eye" | "lock"',
          description: "Named after the first shape. The partners are close, pause, minus, chevron up, check, muted, moon, bell off, eye off and open lock.",
        },
        { name: "active", type: "boolean", description: "Shows the partner." },
        { name: "strokeWidth", type: "number", default: "2", description: "How thick the lines are." },
        { name: "className", type: "string", description: "Sets the size and color, such as size-5." },
      ],
    },
  ],
  keyboard: [],
  accessibility: [
    "The icon is hidden from screen readers. The button around it needs a name, and the name must change with the icon.",
    "With reduced motion on, the icon changes at once.",
  ],
  aiNotes: [
    'active means the state is on, not that the first icon shows. icon="play" active={playing} shows the pause bars while it plays.',
    'Change the aria-label of the button together with the icon: aria-label={playing ? "Pause" : "Play"}.',
    'Say what the picture shows now. icon="lock" active={!locked}, and icon="bell" active={muted}.',
    'For a chevron, active points up. Do not also rotate it with a class. For a chevron that points sideways, add className="-rotate-90".',
    "To add a pair, add two paths to icons in the file. Both need the same commands in the same order, no minus signs, and a number for each number. A line that is only in one shape needs a place inside a line of the other, or it shows as a dot.",
  ],
  related: ["button", "copy-button"],
};
