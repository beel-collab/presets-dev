import type { ComponentDocs } from "./types";

export const storyStage: ComponentDocs = {
  name: "story-stage",
  whenToUse: ["Two to six customer stories, each with a quote and one number that changed."],
  whenNotToUse: ["Short quotes that people should see all at once. Use testimonials.", "One long case study. Give it its own page."],
  examples: [{ title: "Story stage", description: "Swipe, press a name, or go to the next one.", file: "examples/story-stage/basic.tsx" }],
  parts: [
    {
      name: "StoryStage",
      description: "The bars are drawn from the numbers before and now. The number can go down or up.",
      props: [
        { name: "stories", type: "Story[]", description: "Each one: { company, quote, person, role, measure, kind?, photo?, tone? }. measure is { label, unit, before, now }. tone is blue, green, purple or orange. Required." },
        { name: "title", type: "string", description: "The heading of the section. Required." },
      ],
    },
  ],
  keyboard: [
    { keys: "Tab", action: "Moves to the names, then to the story, then to the next button." },
    { keys: "Left / Right arrow", action: "Shows the story before or after, while a name has focus." },
    { keys: "Home / End", action: "Shows the first or last story." },
  ],
  accessibility: [
    "The names are tabs, and each story is the panel of its tab. Stories out of view are skipped by screen readers and by Tab.",
    "The place, such as 2 of 4, and the name are announced when the story changes.",
    "Nothing moves by itself. With reduced motion, the story and the bars change at once.",
  ],
  aiNotes: [
    "The customers, quotes and numbers in the example are made up. Pass real ones, used with permission.",
    "If the title holds a number, change it when you add or remove a story.",
    "Do not add a timer that changes the story. People read at their own speed.",
    "Keep hidden={false} on Tabs.Panel. Without it, a swipe has nothing to show.",
    "All stories are as high as the longest one. Keep the quotes about the same length, under 30 words.",
  ],
  related: ["testimonials", "carousel", "tabs", "logos"],
};
