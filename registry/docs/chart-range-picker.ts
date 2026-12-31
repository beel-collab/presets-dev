import type { ComponentDocs } from "./types";

export const chartRangePicker: ComponentDocs = {
  name: "chart-range-picker",
  whenToUse: [
    "Choosing the days for a report while seeing what happened on them, such as the week of a launch.",
    "One total for a time that people choose, compared with the same number of days before it.",
  ],
  whenNotToUse: [
    "Looking closer at a part of a long line. Use a brush chart, which draws the chosen part large.",
    "Typing or picking exact days without a chart. Use a date picker.",
    "Only a total and its change, with nothing to choose. Use a stat card.",
  ],
  examples: [
    { title: "Agent runs", description: "Drag the window or its ends. The lighter bars are the days it is compared with. On small screens one bar is a week.", file: "examples/chart-range-picker/basic.tsx" },
    { title: "Use the chosen days", description: "An average where less is better. The chosen days are kept outside, so a switch for the months can set them too.", file: "examples/chart-range-picker/use-days.tsx" },
  ],
  parts: [
    {
      name: "ChartRangePicker",
      props: [
        { name: "label", type: "string", description: "What the chart shows. Needed for screen readers. It is not visible, so add a title too." },
        { name: "data", type: "{ time, value }[]", description: "One number for each day, oldest first. time is a day such as \"2026-12-21\". value is a number, or null for no number." },
        { name: "value", type: "{ from, to }", description: "The first and the last chosen day, when you keep them yourself. Both are included." },
        { name: "onValueChange", type: "({ from, to }) => void", description: "Runs when people let go of the window, press a key or press a choice. Not while they drag." },
        { name: "choices", type: "number[]", default: "[7, 30, 90]", description: "How many of the newest days each quick choice shows. An empty list hides the choices." },
        { name: "defaultDays", type: "number", default: "30", description: "How many of the newest days are chosen at first." },
        { name: "by", type: "\"sum\" | \"average\"", default: "\"sum\"", description: "Adds the days up, or takes their average, such as for a share." },
        { name: "lessIsBetter", type: "boolean", default: "false", description: "Shows a fall in green and a rise in red." },
        { name: "format", type: "Intl.NumberFormatOptions", description: "How to write the total, such as { style: \"currency\", currency: \"USD\" }." },
        { name: "locale", type: "string", default: "\"en-US\"", description: "The language for the numbers and the days." },
        { name: "names", type: "{ days, choices, first, last, before, than, up, down, same, alone, empty, none, time, value }", description: "Your own words, such as for another language. Give only the ones to change." },
      ],
    },
  ],
  keyboard: [
    { keys: "Tab", action: "Moves to the quick choices, then to the first and the last day." },
    { keys: "Left / Right arrow", action: "On a choice, picks the one before or after. On an end of the window, moves it by a day." },
    { keys: "Page Up / Page Down", action: "Moves an end of the window by a tenth of the time." },
    { keys: "Home / End", action: "Moves an end of the window as far as it goes." },
  ],
  accessibility: [
    "Both ends of the window are sliders that say their day.",
    "All numbers are also in a hidden table.",
    "The total, the change and the days are normal text. The change says up or down, not only a color.",
    "With reduced motion, the window moves at once.",
  ],
  aiNotes: [
    "from and to are both part of the choice. Ask your server for days up to and including to.",
    "Pass one point for each day, also for days without a run. Days that are left out would make the time shorter.",
    "Load at least twice as many days as the longest choice, or there is nothing to compare it with.",
    "For a rate, set by to \"average\". Adding up daily percents gives a number that means nothing.",
    "It takes the plain average of the days. When busy days should count more, show your own number instead.",
    "Do not add a second chart of the same days below it. For that, use the brush chart.",
  ],
  related: ["brush-chart", "date-picker", "stat-card", "bar-chart"],
};
