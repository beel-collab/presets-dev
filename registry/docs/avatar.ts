import type { ComponentDocs } from "./types";

export const avatar: ComponentDocs = {
  name: "avatar",
  whenToUse: [
    "Showing who did, owns or wrote something, such as in a table, a comment or an account menu.",
  ],
  whenNotToUse: [
    "Decoration, or a person who does not matter to the task.",
    "Company logos. They are often wide and get cut off.",
  ],
  examples: [
    { title: "People", description: "Photos where there are some, letters where not. A person has the same color everywhere, because it comes from the name.", file: "examples/avatar/basic.tsx" },
    { title: "Picture", description: "If the picture does not load, the letters show.", file: "examples/avatar/picture.tsx" },
    { title: "Sizes", file: "examples/avatar/sizes.tsx" },
    { title: "Next to a name", file: "examples/avatar/with-name.tsx" },
  ],
  parts: [
    {
      name: "Avatar",
      props: [
        { name: "name", type: "string", description: "The person or team. Needed even when there is a picture." },
        { name: "src", type: "string", description: "The address of the picture." },
        { name: "size", type: "\"sm\" | \"default\" | \"lg\" | \"xl\"", default: "\"default\"", description: "28, 36, 48 or 64 pixels." },
        { name: "status", type: "\"online\" | \"away\" | \"busy\" | \"offline\" | \"working\"", description: "Adds a small sign at the edge. Each status has its own shape." },
        { name: "...props", type: "Base UI Avatar.Root props", description: "Everything else is passed through." },
      ],
    },
  ],
  keyboard: [],
  accessibility: [
    "Screen readers say the full name, not the letters.",
    "The status has its own shape, and screen readers say it after the name.",
    "When the name is written next to it, add aria-hidden=\"true\", so the name is not said twice. The status is still said.",
  ],
  aiNotes: [
    "Pass the full name. The letters are made for you.",
    "Leave src out when there is no picture. Do not use a placeholder picture.",
    "Only set status when the app really knows it. Write it in words next to the avatar when it matters, such as Back at 2 PM.",
    "If the avatar opens something, put it inside a button, and add sr-only text that says what opens.",
  ],
  related: ["avatar-group", "status-dot", "badge", "table", "dropdown-menu"],
};
