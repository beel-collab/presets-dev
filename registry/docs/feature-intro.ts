import type { ComponentDocs } from "./types";

export const featureIntro: ComponentDocs = {
  name: "feature-intro",
  fullPage: true,
  whenToUse: ["A landing page part about one feature that people understand best when they try it.", "The page of a single new feature, right under the header."],
  whenNotToUse: [
    "Many features at once. Use features.",
    "A story that people read by scrolling. Use the scroll showcase.",
    "The first thing on your home page. Use the hero.",
    "What customers say. Use the story stage.",
  ],
  examples: [
    {
      title: "Feature intro",
      description: "Press a point and watch the hand. Then change the days yourself, or press Play.",
      file: "examples/feature-intro/basic.tsx",
    },
  ],
  parts: [
    {
      name: "FeatureIntro",
      props: [
        { name: "title", type: "string", description: "The heading." },
        { name: "text", type: "ReactNode", description: "One or two sentences below it." },
        { name: "action", type: "{ label, href }", description: "The link above the picture." },
        { name: "group", type: "Group", description: "What the picture is about: title, people, month and five days." },
        { name: "points", type: "Point[]", description: "At least one. Each has title, text, start (how the picture looks first) and presses (what the hand does then)." },
        { name: "className", type: "string", description: "Changes the look of the section." },
      ],
    },
    { name: "press and after", description: "In feature-intro-days.ts. What one press changes, and how the picture looks when the hand is done." },
  ],
  keyboard: [
    { keys: "Tab", action: "Moves through the picture, Play and the points." },
    { keys: "Enter or Space on a point", action: "Shows that point in the picture." },
    { keys: "Enter or Space in the picture", action: "Turns a day on or off, says who has to be there, or plans the day." },
  ],
  accessibility: [
    "Nothing plays until people press Play, and the same button stops it. Pressing anything in the picture stops it too.",
    "The picture is made of real buttons with full names, such as “Owen Adams can come on Tuesday”. A sentence under it says the result, and it is read out when people change something.",
    "While the hand works, changes are not read out, and the focus stays where it was.",
    "With less motion there is no hand. The picture shows the result of each point at once.",
  ],
  aiNotes: [
    "The people and points are made up for this page, so use names that are not real customers. The end of one point is the start of the next: write start: after(group, first).",
    "People and the hand go through the same press function, so the picture can never show something the rules do not allow. For your own feature, keep that idea: write the state, one function for each press, and a picture that draws the state.",
    "The hand finds controls by data-target. Keep it on each control the hand presses, and keep nameOf in step.",
    "Nothing is sent or saved. The button in the picture only changes the picture.",
    "group.days has five entries, and the grid in feature-intro-picture.tsx is made for five. Change the 5 in columns too when you have more or fewer.",
    "Do not start it by itself when the page opens. If you must, keep the Stop button and respect prefers-reduced-motion.",
  ],
  related: ["features", "scroll-showcase", "hero", "cta"],
};
