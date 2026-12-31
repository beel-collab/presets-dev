import type { ComponentDocs } from "./types";

export const appShell: ComponentDocs = {
  name: "app-shell",
  fullPage: true,
  whenToUse: ["The frame around every page of an app, when you bring your own links, bar and account."],
  whenNotToUse: [
    "A finished side with links, groups and an account menu. Use the sidebar block, which stands in this frame.",
    "Public websites. Use a site header and a footer.",
    "A phone app with three to five places. Use a tab bar.",
  ],
  examples: [{ title: "App shell", description: "Make it narrow to see the menu for phones.", file: "examples/app-shell/basic.tsx" }],
  parts: [
    {
      name: "AppShell",
      props: [
        { name: "brand", type: "ReactNode", description: "The logo and name. It stands over the side, and in the bar on small screens." },
        { name: "side", type: "ReactNode", description: "The links, such as a <nav>. On small screens they move into a menu." },
        { name: "top", type: "ReactNode", description: "What people need on every page, such as search and the account. It stands over the page. Without it, wide screens have no bar." },
        { name: "children", type: "ReactNode", description: "The page. It goes inside <main>." },
        { name: "menuLabel", type: "string", default: "\"Menu\"", description: "The name of the menu on small screens." },
        { name: "className", type: "string", description: "Changes the look of the outer box." },
      ],
    },
  ],
  keyboard: [
    { keys: "Tab", action: "The first press shows a “Skip to content” link." },
    { keys: "Esc", action: "Closes the menu on small screens and goes back to its button." },
  ],
  accessibility: [
    "The bar is a header and the page is the main content, so screen readers can jump between them.",
    "On small screens, the focus stays inside the menu while it is open.",
    "The menu closes when people follow a link in it.",
  ],
  aiNotes: [
    "Put it in the layout file, around the pages. Do not add another <main>, because it already has one.",
    "side and brand are rendered twice, once for wide and once for small screens. Do not put ids or form state in them.",
    "It measures its own width, not the screen. Inside it, use @4xl: for wide screens, such as \"hidden @4xl:block\".",
    "Wrap your links in <nav aria-label=\"Main\">. The shell does not add one.",
    "In a side with many links, make the nav \"min-h-0 flex-1 overflow-y-auto\". What comes after it stays at the bottom.",
    "It has a client component inside, but pages in children can stay server components.",
  ],
  related: ["sidebar", "app-sidebar", "top-bar", "tab-bar"],
};
