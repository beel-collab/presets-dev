import type { ComponentDocs } from "./types";

export const docsSidebar: ComponentDocs = {
  name: "docs-sidebar",
  fullPage: true,
  whenToUse: ["Documentation, a manual or a handbook with more than about ten pages, where every page has a few headings."],
  whenNotToUse: [
    "You want a finished documentation website with search, code in several languages and pages to fill. Use the docs site.",
    "The pages of an app, with counts and an account. Use the app sidebar or the sidebar.",
    "Files or a deep tree that people change. Use the tree view.",
  ],
  examples: [
    {
      title: "Docs sidebar",
      description: "Scroll, and see the line on the left follow what is on the screen. Filter for “E-04”. Change the version.",
      file: "examples/docs-sidebar/basic.tsx",
    },
  ],
  parts: [
    {
      name: "DocsSidebar",
      description: "The list on the left, the page, and the next and previous page. In a small place, a bar and a sheet instead of the list.",
      props: [
        { name: "items", type: "DocsItem[]", description: "Groups with items inside, and pages with a title and an href. The order is the order of reading. A page can have a note for “Next”, and words that the filter also finds." },
        { name: "current", type: "string", description: "The href of the open page, the same as in items." },
        { name: "headings", type: "{ id: string; title: string }[]", default: "[]", description: "The headings of the open page. The ids have to be on the headings in children." },
        { name: "onNavigate", type: "(href: string) => void", description: "Gets the href after a plain click, for your router. Without it, the browser opens the link." },
        { name: "versions", type: "{ id: string; label: string }[]", description: "The newest first. With fewer than two there is no switch." },
        { name: "version", type: "string", description: "The id of the version people see." },
        { name: "onVersionChange", type: "(id: string) => void", description: "Called when people choose another version. Without it, there is no switch." },
        { name: "brand", type: "ReactNode", description: "Your logo and name, above the list." },
        { name: "children", type: "ReactNode", description: "The page. It goes inside <main>." },
        { name: "className", type: "string", description: "Changes the look of the outer box." },
      ],
    },
  ],
  keyboard: [
    { keys: "/", action: "Goes to the filter." },
    { keys: "↓ ↑", action: "In the filter and the list: goes to the next or previous row." },
    { keys: "Enter in the filter", action: "Opens the first page that was found." },
    { keys: "Escape in the filter", action: "Clears it. The groups are then as they were before." },
    { keys: "Enter or Space on a group", action: "Opens or closes it." },
  ],
  accessibility: [
    "The open page has aria-current=\"page\", and the part people read has aria-current=\"location\".",
    "After going to another page, the focus is on the main part, so a screen reader starts there.",
    "The first press of Tab shows a link that skips the list.",
    "The number of pages the filter found is read out.",
    "The bar on a phone says the page, and further down also the part.",
  ],
  aiNotes: [
    "Put it in the layout around your pages. It already has a <main>, so do not add another one. The h1 comes from your page.",
    "In Next.js: current is usePathname() and onNavigate is router.push. The links are real links, so they also open in a new tab.",
    "Each heading in headings needs an element with the same id in the page. An id must be on the page only once. Make both from the same data, on the server if you can.",
    "Keep items, headings and versions outside the component or in useMemo. A new headings array for each render starts the scroll watcher again.",
    "Pages can be missing in an older version. onVersionChange has to choose where to go then, and the page should say so. See changeVersion in the example.",
    "Put codes of errors and names people know from elsewhere into words. The filter shows the word it found below the title.",
    "The filter looks at titles and words, not at the text of the pages. For that, add a search with the command menu.",
    "With a fixed header above it, change top-0 of the sticky parts, the 100dvh height and the scroll-mt of the headings. The number in useReading is the height of what covers the page.",
  ],
  related: ["docs-site", "sidebar", "app-sidebar", "tree-view", "command-menu"],
};
