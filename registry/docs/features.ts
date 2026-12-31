import type { ComponentDocs } from "./types";

export const features: ComponentDocs = {
  name: "features",
  whenToUse: [
    "Explaining three to eight things a product does, or what people get.",
  ],
  whenNotToUse: [
    "One big feature that needs a picture or a longer text. Use feature intro.",
    "Comparing plans. Use the pricing block.",
  ],
  examples: [
    { title: "Pictures and icons", file: "examples/features/basic.tsx" },
    { title: "Photos, without colors", description: "Without color the ground is gray, and an icon can be left out.", file: "examples/features/photos.tsx" },
  ],
  parts: [
    {
      name: "Features",
      props: [
        { name: "title", type: "string", description: "The title above them." },
        { name: "text", type: "ReactNode", description: "One or two sentences below the title." },
        { name: "features", type: "Feature[]", description: "title, description, icon, picture and color. Those with a picture come first and are large. The others stand in rows below." },
        { name: "id", type: "string", default: '"features"', description: "For links to this part of the page." },
      ],
    },
    {
      name: "Feature",
      description: "The type of one entry in the list.",
      props: [
        { name: "title", type: "string", description: "What it is, in a few words." },
        { name: "description", type: "ReactNode", description: "One short sentence." },
        { name: "icon", type: "ReactNode", description: "An svg of 24 × 24, also from an icon library. Only for one without a picture." },
        { name: "picture", type: "ReactNode", description: "An img, or a picture of your app. It makes the feature large." },
        { name: "color", type: '"blue" | "green" | "yellow" | "orange" | "red" | "pink" | "purple" | "teal"', description: "A soft color behind the icon or picture. Without it they are gray." },
      ],
    },
  ],
  keyboard: [],
  accessibility: [
    "The features are a list, and each title is a heading.",
    "Icons are decoration, so screen readers skip them. Give a picture an alt text, or an empty one when it only decorates.",
  ],
  aiNotes: [
    "Describe only what the product really does.",
    "Two with a picture and four without fill every row on a wide screen. So do three, six or eight without a picture.",
    "If the project has an icon library, use its icons.",
    "Keep each description to one short sentence.",
    "Leave color out when the brand has a color of its own.",
  ],
  related: ["hero", "pricing", "feature-intro"],
};
