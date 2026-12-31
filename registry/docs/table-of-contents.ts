import type { ComponentDocs } from "./types";

export const tableOfContents: ComponentDocs = {
  name: "table-of-contents",
  whenToUse: [
    "A long article, guide or policy with at least four headings.",
    "People come back to one part of it, or want to know how much is left.",
  ],
  whenNotToUse: [
    "The pages of a manual. Use the docs sidebar.",
    "Steps that people do in an order. Use a stepper.",
    "A text that fits on one or two screens.",
  ],
  examples: [
    { title: "Next to an article", description: "Scroll the text. The line follows, and says how many minutes are left.", file: "examples/table-of-contents/basic.tsx" },
    { title: "On a phone", description: "One line at the top. Press it for all headings.", file: "examples/table-of-contents/phone.tsx" },
    { title: "Headings from the page", description: "For a text that comes from somebody else, such as Markdown.", file: "examples/table-of-contents/found.tsx" },
  ],
  parts: [
    {
      name: "TableOfContents",
      description: "The list of headings, or one line with a menu.",
      props: [
        { name: "items", type: "TocItem[]", description: "Required. Each has the id of a heading, its title, and optionally level 1, 2 or 3." },
        { name: "scrollRef", type: "RefObject<HTMLElement>", description: "The part that scrolls, when it is not the page itself." },
        { name: "offset", type: "number", default: "24", description: "The height of a bar that stays at the top, in pixels. Headings stop below it." },
        { name: "minutes", type: "number", description: "How long the whole text takes. Without it, people see the percent they have read." },
        { name: "layout", type: '"list" | "bar"', default: '"list"', description: "A list for the side of a page, or one line with a menu for a phone." },
        { name: "title", type: "string", default: '"On this page"', description: "Stands above the list and names it." },
        { name: "labels", type: "{ left, end, progress }", description: "Replaces some of the words, for another language." },
      ],
    },
    { name: "useHeadings", description: "Takes a ref to the text and returns the items. It reads every h2, h3 and h4 that has an id." },
  ],
  keyboard: [
    { keys: "Tab", action: "Moves through the headings." },
    { keys: "Enter", action: "Goes to the heading. The next Tab goes on from there." },
    { keys: "Esc", action: "Closes the menu of the bar." },
  ],
  accessibility: [
    "It is a navigation with a name, and the links are real links.",
    "The heading people read now is marked with aria-current and heavier letters, not only with the line.",
    "With reduced motion a press jumps to the heading.",
  ],
  aiNotes: [
    "Every heading needs an id that is the same as in items. A heading without one is never current.",
    "Keep items outside the component or in useMemo. A new list on every render starts the measuring again.",
    "In a page with a bar that stays at the top, pass its height as offset. Do not also set scroll-margin.",
    "On a wide page put it in a column with sticky top-20 and a height such as max-h-[calc(100dvh-6rem)]. The parent must be as tall as the text.",
    "Use layout=\"bar\" for phones and hide the list there, for example with lg:hidden and max-lg:hidden.",
    "Minutes and percent count everything that scrolls. With a tall footer below the text, put the text in its own scrolling part or pass minutes a little higher.",
    "useHeadings is empty in the first render on the server. When you know the headings, pass them as items.",
  ],
  related: ["docs-sidebar", "markdown", "tree-view", "stepper"],
};
