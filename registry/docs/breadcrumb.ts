import type { ComponentDocs } from "./types";

export const breadcrumb: ComponentDocs = {
  name: "breadcrumb",
  whenToUse: ["Pages that sit inside other pages, two or more levels deep.", "Folders and files."],
  whenNotToUse: [
    "Pages next to each other. Use tabs or a sidebar.",
    "The steps of a form. People should see how many are left.",
    "Where people clicked before. The back button does that.",
  ],
  examples: [
    { title: "Page header", file: "examples/breadcrumb/page-header.tsx" },
    { title: "When there is less room", description: "The middle folds into a menu, then the last title is cut.", file: "examples/breadcrumb/resize.tsx" },
  ],
  parts: [
    {
      name: "Breadcrumb",
      description: "The whole path.",
      props: [
        { name: "items", type: "{ title: string; href: string; icon?: ReactNode }[]", description: "From the first page to the one people are on. The last one is not a link." },
        { name: "link", type: "ElementType", default: '"a"', description: "Your link component, such as Link from next/link. It gets href, className and children." },
        { name: "...props", type: 'ComponentProps<"nav">', description: "Everything else goes to the nav element." },
      ],
    },
  ],
  keyboard: [
    { keys: "Tab", action: "Moves through the pages and the menu of folded ones." },
    { keys: "Enter", action: "Goes to the page, or opens the menu." },
    { keys: "Up and Down", action: "Move through the open menu." },
  ],
  accessibility: [
    "With two paths on one page, give each its own aria-label.",
    "It is a nav with an ordered list, and the last part has aria-current=\"page\".",
    "The menu button says how many pages it holds.",
    "A title that is cut off is still read in full, and shows when you point at it.",
  ],
  aiNotes: [
    "In a Next.js app, pass link={Link}. Without it every step loads the whole page again.",
    "Include the current page as the last item, with its own href.",
    "Every href must be different. It is used as the key.",
    "It fills the width it gets. In a row with buttons, let it shrink and do not give it a fixed width.",
    "Do not fold pages yourself. It measures the room and does it.",
  ],
  related: ["dropdown-menu", "tabs", "sidebar"],
};
