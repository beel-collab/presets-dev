import type { ComponentDocs } from "./types";

export const avatarGroup: ComponentDocs = {
  name: "avatar-group",
  whenToUse: ["Showing who is in a team, a project or a task in a small space.", "Showing who is looking at the same page right now."],
  whenNotToUse: ["One person. Use an avatar.", "People to manage, with roles or actions. Use a table.", "Only the people who are here at this moment, with words for who came and left. Use a presence stack."],
  examples: [
    { title: "Basic", description: "Press the group to see everyone. A dot means the person is here now.", file: "examples/avatar-group/basic.tsx" },
    { title: "People join and leave", file: "examples/avatar-group/live.tsx" },
    { title: "Small, in rows", file: "examples/avatar-group/small.tsx" },
  ],
  parts: [
    {
      name: "AvatarGroup",
      props: [
        { name: "label", type: "string", description: "What these people are, such as \"Project members\". It is the title of the list." },
        { name: "people", type: "{ name, src?, note?, here?, id? }[]", description: "Everyone, in the order to show them. note is a second line in the list. here adds a dot." },
        { name: "max", type: "number", default: "4", description: "How many people show before the number. One more shows when only one would be left." },
        { name: "size", type: '"sm" | "default" | "lg"', default: '"default"', description: "The same sizes as Avatar." },
      ],
    },
  ],
  keyboard: [
    { keys: "Enter or Space", action: "Opens the list." },
    { keys: "Esc", action: "Closes the list and goes back to the group." },
  ],
  accessibility: [
    "The group is one button. Its name has the people it shows and how many more there are.",
    "In the list, \"Here now\" is written out, so the dot is not the only sign.",
    "Joining and leaving is not announced, because it happens often and is not urgent.",
  ],
  aiNotes: [
    "Pass everyone in people, not only the first few. It counts the rest and lists them all.",
    "To show who is here first, sort people yourself. The row keeps your order. The list puts them first.",
    "Give each person an id when two can have the same name.",
    "It is not connected to anything live. Update people when your server says someone came or left, and it will animate.",
    "It shows nothing when people is empty.",
    "Do not put it inside a link or a button. It is a button itself.",
  ],
  related: ["avatar", "popover", "table", "presence-stack"],
};
