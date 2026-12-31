import type { ComponentDocs } from "./types";

export const activityRings: ComponentDocs = {
  name: "activity-rings",
  whenToUse: [
    "Showing two or three goals that start again every day, such as focus time, reviews and steps.",
    "When people want to close all of them, and look back at the week.",
  ],
  whenNotToUse: [
    "Parts of one whole. Use a donut chart.",
    "One goal. Use a progress bar or a gauge.",
    "Goals for a month or a year with a plan behind them. Use the goals block.",
  ],
  examples: [
    { title: "A week", description: "Pick a day and the rings move to it. A ring that goes past its goal starts a second round.", file: "examples/activity-rings/basic.tsx" },
    { title: "Only today", file: "examples/activity-rings/today.tsx" },
  ],
  parts: [
    {
      name: "ActivityRings",
      props: [
        { name: "label", type: "string", description: "What the rings show. Needed for screen readers. It is not visible, so add a title too." },
        { name: "goals", type: "{ label, goal, unit?, one?, format? }[]", description: "One to four goals, from the outer to the inner ring. unit is a word after the number, one is the same word for exactly one, format takes the options of Intl.NumberFormat." },
        { name: "days", type: "{ label, values? }[]", description: "The days in order. values has one number for each goal. Leave it out for a day that has not come yet. With one day there is no week below." },
        { name: "day", type: "number", description: "The place of the chosen day in the list, starting at 0. Without it, the last day with numbers is chosen first." },
        { name: "onDayChange", type: "(day: number) => void", description: "Called when people pick another day." },
        { name: "locale", type: "string", default: "\"en-US\"", description: "The language for the numbers." },
      ],
    },
  ],
  keyboard: [
    { keys: "Tab", action: "Moves to the chosen day." },
    { keys: "Arrow keys", action: "Picks the day before or after." },
  ],
  accessibility: [
    "The rings are a picture. Everything they say is also written: the amount, the goal and what is left.",
    "Each day says how many goals were done, such as \"Mon, 2 of 3 done\".",
    "A goal that is done has a check mark and the word, not only a full ring.",
  ],
  aiNotes: [
    "values are the real amounts, not percents: 6240 steps, not 0.78.",
    "values must have the same order and length as goals.",
    "Do not cut a value at its goal. The chart shows more than the goal as a second round.",
    "Give all seven days and leave values out for the ones to come, so the week does not change its width.",
    "With day you control the choice, and must change it in onDayChange. Use it when a title should name the day.",
    "For minutes, hours and liters use format with style \"unit\". For other words use unit, in the plural, and one for the singular: unit \"reviews\", one \"review\". Without one, the last review reads \"1 left\".",
  ],
  related: ["progress", "gauge", "activity-heatmap", "goals"],
};
