import type { ComponentDocs } from "./types";

export const barChartRace: ComponentDocs = {
  name: "bar-chart-race",
  whenToUse: [
    "Showing how a ranking turned around over the years or months, when the overtaking is the story.",
    "A talk, a report or a yearly review, where people have time to watch.",
  ],
  whenNotToUse: [
    "Explaining each step in words and following one name. Use the chart replay block.",
    "Only the first and the last moment matter. Use a slope chart, which shows both at once.",
    "Reading or comparing exact numbers over time. Use a line chart.",
    "One moment only. Use a bar chart.",
  ],
  examples: [
    { title: "Projects by language", description: "It plays once when people see it. Rust comes in later, when it is large enough.", file: "examples/bar-chart-race/basic.tsx" },
    { title: "Money, played by hand", description: "It starts at the newest month and waits for a press.", file: "examples/bar-chart-race/money.tsx" },
  ],
  parts: [
    {
      name: "BarChartRace",
      props: [
        { name: "label", type: "string", description: "What the chart shows. Needed for screen readers. It is not visible, so add a title too." },
        { name: "data", type: "{ name, values }[]", description: "One entry for each bar. values has one number for each moment, or null when it was not there." },
        { name: "moments", type: "string[]", description: "The names of the moments from old to new, such as \"2026\" or \"Dec 2026\"." },
        { name: "most", type: "number", default: "8", description: "The most bars to show at once." },
        { name: "duration", type: "number", default: "1200", description: "Milliseconds from one moment to the next." },
        { name: "autoPlay", type: "boolean", default: "false", description: "Plays once when people can see it. It does not for people who want less motion." },
        { name: "format", type: "Intl.NumberFormatOptions", description: "How to write the numbers, such as { style: \"currency\", currency: \"USD\" }." },
        { name: "locale", type: "string", default: "\"en-US\"", description: "The language for the numbers." },
        { name: "names", type: "{ play, pause, moment, name, none, empty }", description: "Your own words, such as for another language. Give only the ones to change." },
      ],
    },
  ],
  keyboard: [
    { keys: "Space or Enter", action: "On the button, plays or pauses." },
    { keys: "Left / Right arrow", action: "On the time line, goes to the moment before or after." },
    { keys: "Home / End", action: "On the time line, goes to the first or last moment." },
  ],
  accessibility: [
    "The time line says the moment and its three largest numbers. After a pause, the same words are read out.",
    "While it plays nothing is read out, because the numbers change too fast.",
    "All numbers are also in a hidden table.",
    "With reduced motion it does not start by itself, and goes from moment to moment without moving.",
  ],
  aiNotes: [
    "The scale follows the largest bar of each moment, so a bar can get shorter while its number grows. If that would mislead people, use a line chart.",
    "While it plays, the numbers between two moments are worked out. When it is still, they are your numbers.",
    "values needs exactly one entry for each moment. Use null and not 0 for something that was not there yet.",
    "Put running totals in values if you want totals. The chart does not add anything up.",
    "Eight colors repeat after eight bars. The names say which is which, so do not add a legend.",
    "Use autoPlay for one chart on a page at most.",
  ],
  related: ["chart-replay", "slope-chart", "bar-chart", "line-chart"],
};
