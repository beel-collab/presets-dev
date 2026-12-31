import type { ComponentDocs } from "./types";

export const emptyState: ComponentDocs = {
  name: "empty-state",
  whenToUse: [
    "A page, list or table with nothing in it yet.",
    "A search or a filter that finds nothing.",
    "Something people cannot see, or that did not load.",
  ],
  whenNotToUse: [
    "Content that is still loading. Use a skeleton.",
    "A problem next to content that is there. Use an alert.",
    "Several first steps for a new account. Use a checklist or onboarding steps.",
    "A larger picture for no results, offline, all done or not found. Give it an empty picture as art.",
  ],
  examples: [
    { title: "First time", file: "examples/empty-state/basic.tsx" },
    { title: "No results", description: "Says what people searched for, and offers a way back.", file: "examples/empty-state/search.tsx" },
    { title: "No access, and an error", file: "examples/empty-state/problems.tsx" },
    { title: "With a logo", description: "For something people have to connect first.", file: "examples/empty-state/own-art.tsx" },
  ],
  parts: [
    {
      name: "EmptyState",
      props: [
        { name: "title", type: "ReactNode", description: "What is going on, in a few words." },
        { name: "kind", type: '"first" | "no-results" | "no-access" | "error" | "done"', default: '"first"', description: "Picks the icon." },
        { name: "description", type: "ReactNode", description: "What people can do about it." },
        { name: "action", type: "ReactNode", description: "One button, or a button and a link." },
        { name: "art", type: "ReactNode", description: "Your own icon, logo or picture. Use null for none." },
        { name: "as", type: '"h1" | "h2" | "h3" | "h4" | "p"', default: '"h3"', description: "The heading level that fits the page." },
      ],
    },
    {
      name: "EmptyStateIcon",
      description: "One of the five icons, to use somewhere else.",
      props: [{ name: "kind", type: '"first" | "no-results" | "no-access" | "error" | "done"', default: '"first"', description: "Which icon." }],
    },
  ],
  keyboard: [],
  accessibility: [
    "The icon is hidden from screen readers. The words say everything.",
    "For no results and errors, the text is a status, so screen readers can read it when it changes.",
  ],
  aiNotes: [
    "kind only picks the icon. Write the title, the description and the action for your page.",
    "Say what to do next, not only what is missing. \"Add your first project\" is better than \"No projects\".",
    "Tell first time and no results apart. An empty list after a search needs \"Clear search\", not \"Add a project\".",
    "When the button makes the empty state go away, move focus to what comes in its place.",
    "Use done for a list that people finished, and first for one that was never filled.",
    "Never blame people, and do not say an error is their fault. Say whether their work is safe.",
  ],
  related: ["skeleton", "alert", "checklist", "table", "empty-picture"],
};
