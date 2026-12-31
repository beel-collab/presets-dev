import type { ComponentDocs } from "./types";

export const dashboard: ComponentDocs = {
  name: "dashboard",
  whenToUse: ["The first page people see after signing in, when they need to know how things are going."],
  whenNotToUse: [
    "Public pages that explain a product. Use the landing page.",
    "When people sign in to do one task. Open that task instead.",
  ],
  examples: [{ title: "Dashboard", file: "examples/dashboard/basic.tsx" }],
  parts: [
    {
      name: "Dashboard",
      description: "Puts the sidebar, overview, invoices and activity in order. It takes everything the parts need.",
      props: [
        { name: "company, logo, links, bottomLinks, current, user, accountLinks, onSignOut", type: "SidebarLayout props", description: "Your menu on the left, the same as on your other pages. bottomLinks, logo, accountLinks and onSignOut can be left out." },
        { name: "ranges", type: "DashboardRange[]", description: "One for each tab, such as Week, Month and Year: four numbers, the revenue of each point, now and before, and how often each AI model ran." },
        { name: "invoices", type: "Invoice[]", description: "The invoices to pay: id, company, its logo as icon, amount, status and due." },
        { name: "activity", type: "DashboardActivity[]", description: "What people did, and what agents did, newest first: person, icon for the logo of an agent, text and when." },
        { name: "onCreate", type: "(invoice: { company, amount, due }) => Promise<Invoice>", description: "Adds an invoice, and returns it with its number. Throw an error when it did not work: the form stays open with what people typed." },
        { name: "onStatusChange", type: "(id: number, status) => Promise<unknown>", description: "Saves that an invoice is paid, or its old status after Undo. Throw an error when it did not work." },
        { name: "onDelete", type: "(id: number) => Promise<unknown>", description: "Deletes an invoice. Throw an error when it did not work: the row comes back." },
        { name: "onRestore", type: "(invoice: Invoice) => Promise<unknown>", description: "Brings a deleted invoice back. Without it, there is no Undo after deleting." },
      ],
    },
    { name: "DashboardOverview", description: "Four numbers, the revenue with its chart, and the agent runs by model, for a week, a month or a year. Takes ranges. In dashboard-overview.tsx." },
    { name: "DashboardInvoices", description: "A table to search, sort and change, with a form for new invoices. Takes invoices and the four functions. In dashboard-invoices.tsx." },
    { name: "SidebarLayout", description: "The frame with the links and the account. It is the sidebar block." },
  ],
  keyboard: [
    { keys: "Tab", action: "The first press shows a “Skip to content” link. After that, it moves through the page." },
    { keys: "Left / Right arrow", action: "Changes the time on the tabs, and moves through the points when the chart has focus." },
    { keys: "Esc", action: "Closes the menu, the form or a message. In the search box, it clears the search." },
  ],
  accessibility: [
    "The page has one h1, and every part has its own heading.",
    "Changes are announced, such as “Invoice 1046 marked as paid”.",
    "After an invoice is deleted, the keyboard continues from the Invoices title.",
  ],
  aiNotes: [
    "Show it as the whole page: return <Dashboard … /> with its data from the route. It already has a <main>.",
    "Add <Toaster /> from components/presets/toast once in the root layout. Without it, the messages do not show.",
    "company, links, current and user go to the sidebar. Link only to pages that exist.",
    "In dashboard-overview.tsx, the changes in percent are worked out from the numbers. Do not write them by hand.",
    "A change shows at once, and the message comes after your server answered. When it throws, the row goes back and a message says so. Check on the server that the person is allowed to.",
    "When the app has more pages, move SidebarLayout to the layout file, so it stays while pages change.",
    "If the project has no invoices, keep the table and change the columns to what the project has.",
  ],
  related: ["sidebar", "stat-card", "line-chart", "table", "toast"],
};
