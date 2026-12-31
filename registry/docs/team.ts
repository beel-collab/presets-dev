import type { ComponentDocs } from "./types";

export const team: ComponentDocs = {
  name: "team",
  whenToUse: ["Showing the people of a small company or one team, with a few words about each."],
  whenNotToUse: ["Managing who has access to an app. Use members.", "Showing who works on one thing, in a small space. Use avatar group.", "More than about twenty people. Show only names and roles."],
  examples: [
    { title: "Team", description: "Press a person to read more. The others stay where they are.", file: "examples/team/basic.tsx" },
    { title: "Gallery", description: "One person large, with the words next to it. Good for a few people with strong pictures.", file: "examples/team/gallery.tsx" },
    { title: "List", description: "Everybody in rows, with nothing to press. Good for people who want to read, and for printing.", file: "examples/team/list.tsx" },
  ],
  parts: [
    {
      name: "Team",
      description: "The first person is open at the start.",
      props: [
        { name: "people", type: "TeamPerson[]", description: "Each one: { name, role, about, id?, picture?, photo?, facts?, email? }. picture is { src, alt } and fills the card. photo is a small round one. facts is a list of { label, value }. Required." },
        { name: "title", type: "string", description: "The heading of the section. Required." },
        { name: "text", type: "string", description: "A sentence below the heading." },
        { name: "layout", type: "\"cards\" | \"gallery\" | \"list\"", default: "\"cards\"", description: "cards: press a person to read more. gallery: one person large, the others small. list: everybody in rows, with all words in sight." },
        { name: "defaultOpen", type: "string | null", description: "The id or name of the person who is open at the start, or null for nobody. The first person if you leave it out. In the gallery there is always someone open, and the list does not use it." },
      ],
    },
  ],
  keyboard: [
    { keys: "Tab", action: "Moves from person to person, and into the open one." },
    { keys: "Enter / Space", action: "Opens or closes a person." },
    { keys: "Left / Right", action: "In the gallery: shows the next or the last person." },
  ],
  accessibility: [
    "Each person is a heading with a button that says if it is open.",
    "The text about a person comes right after that person, also when it shows below the whole row.",
    "The gallery is a set of tabs. Each small picture has the name of the person.",
    "With reduced motion, a person opens at once.",
    "A search in the page also finds closed people and opens them, in browsers that support it.",
  ],
  aiNotes: [
    "The people in the example are made up. Do not publish names, photos or emails without asking the people.",
    "Give everybody a picture, or nobody. Use pictures of the same kind, 560 by 700 pixels, such as portraits, or hands at work as in the example.",
    "For the small round photo, use a square picture of at least 112 pixels.",
    "Two people with the same name each need an id.",
    "If the title holds a number, update it when people join or leave.",
    "Keep grid-flow-dense. It places the open panel below the row without counting columns.",
  ],
  related: ["avatar", "accordion", "avatar-group", "testimonials"],
};
