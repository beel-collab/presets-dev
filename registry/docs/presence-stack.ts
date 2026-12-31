import type { ComponentDocs } from "./types";

export const presenceStack: ComponentDocs = {
  name: "presence-stack",
  whenToUse: ["Showing who has the same page, note or board open at this moment.", "When people come and go while others look on."],
  whenNotToUse: [
    "The members of a team or project, here or not. Use an avatar group, which also opens a list of everyone.",
    "One person. Use an avatar with a status.",
    "Showing where people are on the page. Use live cursors.",
  ],
  examples: [
    { title: "Basic", description: "The words say who came and who left, then how many are here.", file: "examples/presence-stack/basic.tsx" },
    { title: "Sizes", file: "examples/presence-stack/sizes.tsx" },
  ],
  parts: [
    {
      name: "PresenceStack",
      props: [
        { name: "people", type: "{ name, src?, away?, id? }[]", description: "Only the people who are here now. away is for somebody who is here but not looking, such as in another tab." },
        { name: "max", type: "number", default: "5", description: "How many faces show before the number. One more shows when only one would be left." },
        { name: "size", type: '"sm" | "default" | "lg"', default: '"default"', description: "The same sizes as Avatar." },
        { name: "hideText", type: "boolean", default: "false", description: "Hides the words next to the faces." },
      ],
    },
  ],
  keyboard: [],
  accessibility: [
    "It is a list with the name of each person and \"Online\" or \"Away\".",
    "Somebody who is away loses the color of the picture, and the words next to the faces count them.",
    "Coming and going is not read out, because it happens often and is not urgent.",
    "With reduced motion, faces are there or gone at once.",
  ],
  aiNotes: [
    "It is not connected to anything live. Change people when your server says that someone came or left.",
    "Take a person out of people when they leave. away does not mean that they left.",
    "Give people a new list for each change. Do not push into the old one.",
    "Keep the order of the list the same, and put new people at the end. Otherwise the faces jump.",
    "Give each person an id when two can have the same name.",
  ],
  related: ["avatar-group", "avatar", "status-dot", "live-cursors"],
};
