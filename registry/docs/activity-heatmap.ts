import type { ComponentDocs } from "./types";

export const activityHeatmap: ComponentDocs = {
  name: "activity-heatmap",
  whenToUse: ["Showing on which days something happened over a long time, such as commits, visits or training.", "When the rhythm matters more than the exact number: busy weeks, free weekends, long breaks."],
  whenNotToUse: ["Comparing exact amounts. Use a bar chart.", "Following a trend. Use a line chart.", "Less than about two months. A bar for each day is easier to read."],
  examples: [
    { title: "A year of commits", description: "Point at a day, or use the arrow keys, to read it below the squares. On a phone it starts at today and scrolls back, and the number below counts the weeks in view.", file: "examples/activity-heatmap/commits.tsx" },
    { title: "A few months", description: "Fewer weeks, starting on Monday.", file: "examples/activity-heatmap/half-year.tsx" },
  ],
  parts: [
    {
      name: "ActivityHeatmap",
      props: [
        { name: "label", type: "string", description: "What is counted. Needed for screen readers. It is not visible, so add a title too." },
        { name: "days", type: "Record<string, number>", description: "The number for each day, with the date as YYYY-MM-DD. Days that are not there count as zero." },
        { name: "to", type: "string", description: "The last day to show, as YYYY-MM-DD. Usually today. Without it, the newest day in the data is the last one." },
        { name: "weeks", type: "number", default: "53", description: "How many columns to show." },
        { name: "weekStart", type: "0 | 1", default: "0", description: "0 for Sunday, 1 for Monday." },
        { name: "unit", type: "{ one, other }", default: "{ one: \"entry\", other: \"entries\" }", description: "The words after a number." },
        { name: "locale", type: "string", default: "\"en-US\"", description: "The language for dates and numbers." },
      ],
    },
  ],
  keyboard: [
    { keys: "Tab", action: "Moves to the squares and reads the last day." },
    { keys: "Up / Down arrow", action: "Moves one day back or forward." },
    { keys: "Left / Right arrow", action: "Moves one week back or forward." },
    { keys: "Home / End", action: "Moves to the first or last day." },
    { keys: "Esc", action: "Shows the total again." },
  ],
  accessibility: [
    "Screen readers say each day with its number as people move through it. A hidden table has the total and the active days of each month.",
    "The day people point at shows as text below, so nobody has to guess a number from a tone.",
  ],
  aiNotes: [
    "Pass to with today's date in the time zone of the person. Work it out on the server or in an effect, so the page does not change while it loads.",
    "The keys of days are plain dates such as \"2026-03-04\", not times. Count your events per day first.",
    "The four blue tones each hold about a quarter of the active days. They are not fixed amounts, so two people's charts cannot be compared by tone.",
    "Do not make up activity to fill the squares. An empty year is a true answer.",
    "The squares cannot be pressed. To open a day, put a list below the chart.",
  ],
  related: ["bar-chart", "line-chart", "sparkline", "region-map"],
};
