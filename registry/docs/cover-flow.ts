import type { ComponentDocs } from "./types";

export const coverFlow: ComponentDocs = {
  name: "cover-flow",
  whenToUse: ["Five to fifteen pictures of one kind where one is in front, such as products, records or books.", "A place on a website where looking around is part of the fun."],
  whenNotToUse: [
    "Cards with text, buttons or links to read. Use a carousel, it shows them flat.",
    "Pictures that people want to see all at once. Use photo-wall.",
    "Something everyone must see. Many people never go past the first picture.",
  ],
  examples: [
    { title: "Wallpapers", description: "Drag, throw, swipe, press a picture at the side, or use the arrows.", file: "examples/cover-flow/basic.tsx" },
    { title: "Another shape", file: "examples/cover-flow/square.tsx" },
  ],
  parts: [
    {
      name: "CoverFlow",
      props: [
        { name: "items", type: "{ id, picture, title, about? }[]", description: "The pictures with their words. picture is an <img> or another element, and fills the cover." },
        { name: "label", type: "string", description: 'What the pictures are, such as "Wallpapers". Needed for screen readers.' },
        { name: "defaultIndex", type: "number", default: "0", description: "Which picture is in front at first. The middle one looks best." },
        { name: "onIndexChange", type: "(index: number) => void", description: "Called when another picture comes to the front." },
        { name: "action", type: "ReactNode", description: "Shown between the arrows instead of the count, such as a link to the picture in front. onIndexChange says which one that is." },
        { name: "coverClassName", type: "string", default: '"aspect-4/5 rounded-2xl"', description: "The shape and corners of a cover, such as aspect-square." },
      ],
    },
  ],
  keyboard: [
    { keys: "Tab", action: "Moves to the pictures, then to the arrows." },
    { keys: "Left / Right arrow", action: "Brings the previous or next picture to the front." },
    { keys: "Home / End", action: "Goes to the first or last picture." },
  ],
  accessibility: [
    "Every picture says its title and place, such as 2 of 5. The words of the one in front are announced when it changes.",
    "It never moves by itself, and everything a drag does can also be done with a key or a button.",
    "With reduced motion the next picture is in front at once.",
  ],
  aiNotes: [
    "Give each picture an alt text that says what is on it. The title is not enough.",
    "Set defaultIndex to the middle, so there are pictures on both sides.",
    "Use pictures of one shape. They are cut to fill the cover, so keep the subject in the middle.",
    "Keep titles and about short. The longest one sets the height for all.",
    "Do not add a timer that moves the pictures.",
    "It goes from left to right, also on a page that is written from right to left.",
  ],
  related: ["carousel", "photo-wall", "photo-viewer", "card-stack"],
};
