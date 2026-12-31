import type { ComponentDocs } from "./types";

export const emptyPicture: ComponentDocs = {
  name: "empty-picture",
  whenToUse: [
    "An empty state with room for a picture: a page, a large panel, a phone screen.",
    "A list that is loading or did not load, a search without results, no connection, a list that is done, a page that does not exist.",
  ],
  whenNotToUse: [
    "The words and the button. Use an empty state, and give it this picture as art.",
    "A small box, a menu or a table row. Words are enough there.",
    "The first visit or no access. Empty state has its own icons for these.",
  ],
  examples: [
    { title: "Loading, empty and error", description: "One list in all its states. Each has its own picture and a way to go on.", file: "examples/empty-picture/states.tsx" },
    { title: "The six pictures", description: "Each one as the art of an empty state.", file: "examples/empty-picture/basic.tsx" },
    { title: "In a search", description: "It appears when nothing fits, with a way back.", file: "examples/empty-picture/search.tsx" },
  ],
  parts: [
    {
      name: "EmptyPicture",
      description: "The top of a small window that fades out. It takes all other props of a div.",
      props: [
        { name: "kind", type: '"loading" | "error" | "no-results" | "offline" | "all-done" | "not-found"', description: "What happened." },
        { name: "text", type: "string", description: "Words from your app inside the picture: the search, the file, the task, the address or what did not load. Without it, a gray line stands in." },
        { name: "className", type: "string", description: "Its width, such as w-72. It is 16rem wide by itself, and gets smaller in a small space." },
      ],
    },
  ],
  keyboard: [],
  accessibility: ["Screen readers skip the picture. Say in words what happened.", "The colors come from your theme, in light and in dark mode."],
  aiNotes: [
    "It is only the picture. Put it in the art prop of EmptyState, which has the title, the text and the button.",
    "Pass what people really typed or opened as text, so the picture shows their own words.",
    "Choose by what happened. all-done is for a list that people finished, not for one that was never filled.",
    "loading is for a whole page or panel that waits for its first answer. For a list whose shape you know, use a skeleton.",
    "One picture on a page is enough. The grid in the second example only shows the set.",
  ],
  related: ["empty-state", "onboarding-steps", "skeleton"],
};
