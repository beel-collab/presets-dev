import type { ComponentDocs } from "./types";

export const pagination: ComponentDocs = {
  name: "pagination",
  whenToUse: ["Long tables and search results people go back to.", "Pages that need their own address."],
  whenNotToUse: ["A feed people read from top to bottom. Use a button that loads more.", "Steps of a form. Show a step counter."],
  examples: [
    { title: "Basic", file: "examples/pagination/basic.tsx" },
    { title: "Links", description: "Each page is a real link. No JavaScript needed.", file: "examples/pagination/links.tsx" },
    { title: "In a narrow space", description: "It switches by the space it has, so it also works in a side panel.", file: "examples/pagination/compact.tsx" },
  ],
  parts: [
    {
      name: "Pagination",
      props: [
        { name: "page", type: "number", description: "The page people are on. The first one is 1." },
        { name: "total", type: "number", description: "How many rows there are on all pages, not how many pages." },
        { name: "pageSize", type: "number", default: "20", description: "How many rows are on one page." },
        { name: "onPageChange", type: "(page: number) => void", description: "Called when people choose a page." },
        { name: "href", type: "(page: number) => string", description: "The address of a page. Makes real links." },
        { name: "onPageSizeChange", type: "(pageSize: number, page: number) => void", description: "Shows the choice of rows per page. page is the page that then has the row people were looking at." },
        { name: "pageSizes", type: "number[]", default: "[10, 20, 50, 100]", description: "The choices for rows per page." },
        { name: "label", type: "string", default: '"Pages"', description: "Names the buttons for screen readers. Change it when a page has two of these." },
        { name: "locale", type: "string", default: '"en-US"', description: "The language for the numbers." },
      ],
    },
  ],
  keyboard: [
    { keys: "Tab", action: "Moves through the pages." },
    { keys: "Enter", action: "Goes to the page. Focus stays on that number." },
  ],
  accessibility: [
    "The current page is marked with aria-current.",
    "The row numbers are announced when the page changes.",
    "Previous and Next stay focusable at the ends, so keyboard users do not lose their place.",
  ],
  aiNotes: [
    "It only shows the pages. Cut the rows yourself, or ask your server for that page.",
    "Pass the number of rows as total. It counts the pages.",
    "In a server component, use only href. onPageChange and onPageSizeChange need a client component.",
    "To go to a page without a reload, pass both: href for the address and onPageChange with your router, such as router.push.",
    "In onPageSizeChange, set both the size and the page it gives you.",
    "When a filter changes, set the page back to 1.",
  ],
  related: ["table", "select", "data-table"],
};
