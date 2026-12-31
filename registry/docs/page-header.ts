import type { ComponentDocs } from "./types";

export const pageHeader: ComponentDocs = {
  name: "page-header",
  fullPage: true,
  whenToUse: ["The page of one project, customer, order or product, with two to six tabs that people scroll through."],
  whenNotToUse: [
    "The links between the main pages of an app. Use a top bar or a sidebar.",
    "A short page that never scrolls. A plain heading is enough.",
    "Switching a small part of a page. Use tabs.",
  ],
  examples: [{ title: "Page header", description: "Scroll, then change the tab. Add task works too.", file: "examples/page-header/basic.tsx" }],
  parts: [
    {
      name: "PageHeader",
      description: "The header, the tabs and what is in them.",
      props: [
        { name: "title", type: "string", description: "The name of the page. It is the <h1>, and shows two lines at most." },
        { name: "tabs", type: "{ value, label, count?, content }[]", description: "The tabs in order. Leave count out when there is nothing to count." },
        { name: "parent", type: "{ label: string; href: string }", description: "The page above this one." },
        { name: "status", type: "ReactNode", description: "The state of the page, such as a Badge. It stands beside the title and scrolls away." },
        { name: "description", type: "ReactNode", description: "One or two sentences." },
        { name: "meta", type: "ReactNode", description: "Small facts, such as the place, the date and the people." },
        { name: "actions", type: "ReactNode", description: "Buttons that stay at the top right, also in the small bar." },
        { name: "value", type: "string", description: "The open tab, when you control it." },
        { name: "defaultValue", type: "string", default: "the first tab", description: "The tab that is open at the start." },
        { name: "onValueChange", type: "(value: string) => void", description: "Called when people open another tab." },
        { name: "locale", type: "string", default: '"en-US"', description: "How the counts are written." },
        { name: "className", type: "string", description: "Changes the look of the outer box. Set --edge to change the space at the sides." },
      ],
    },
  ],
  keyboard: [
    { keys: "Tab", action: "Moves from the buttons to the link above the title, the tabs and what is in the open tab." },
    { keys: "← →", action: "Moves between the tabs. Enter or Space opens one." },
  ],
  accessibility: [
    "The title is the main heading of the page and is never written twice, so screen readers hear it once.",
    "The count is read with the name of its tab, such as “Tasks 11”.",
    "What has the keyboard focus never hides under the bar.",
    "For people who ask for less motion, the title changes its size at once.",
  ],
  aiNotes: [
    "Do not put a box with overflow hidden or auto around it, except the one that scrolls. The bar sticks to the nearest box that scrolls.",
    "Nothing else may stick to the top of the same page. Under an app bar of 56 pixels, add that height to top-0, top-6.5, top-13 and scroll-mt-13 in page-header.tsx.",
    "When each tab is a page of its own, pass the tab from the path as value and go to the new path in onValueChange.",
    "Keep the count right after every change. Work it out from the same list that the tab shows.",
    "Keep the buttons in actions small (size=\"sm\"). Give the one thing people do most the dark button, at the end, and put the rest in a menu. On phones the title has a bit more than half of the bar.",
    "The Add task button, menu and lists are only in the example. Replace them with your own.",
  ],
  related: ["tabs", "breadcrumb", "top-bar", "app-sidebar"],
};
