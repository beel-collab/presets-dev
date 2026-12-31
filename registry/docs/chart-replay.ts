import type { ComponentDocs } from "./types";

export const chartReplay: ComponentDocs = {
  name: "chart-replay",
  whenToUse: ["Showing how a ranking became what it is: products, teams, countries or pages over months or years.", "A talk or a report where the way there matters more than the last number."],
  whenNotToUse: [
    "Only bars that overtake each other, without a story in words. Use the smaller bar chart race.",
    "Comparing the numbers of one moment. Use a bar chart.",
    "Reading all lines at once, without moving. Use a line chart.",
    "Which days were busy. Use an activity heatmap.",
    "Working with the numbers every day. Use the metric explorer.",
  ],
  examples: [
    {
      title: "Chart replay",
      description: "It plays once when it comes into view. Press Replay, or drag along the line. Press a row to follow another feature.",
      file: "examples/chart-replay/basic.tsx",
    },
  ],
  parts: [
    {
      name: "ChartReplay",
      props: [
        { name: "series", type: "ReplaySeries[]", description: "Leave it out while you load. What is ranked: a name, and one number for each moment. Use null when it was not there." },
        { name: "moments", type: "ReplayMoment[]", description: 'Leave it out while you load. The moments from old to new, each with a name such as "June 2026" and a short one such as "Jun".' },
        { name: "follow", type: "string", default: "the largest at the end", description: "The name of the series that is followed at first." },
        { name: "unit", type: "string", description: 'What the numbers count, such as "teams". It is used in the sentence.' },
        { name: "title", type: "string", description: "The name at the top." },
        { name: "playInView", type: "boolean", default: "false", description: "Plays once by itself when it comes into view, but not for people who want less movement. Without it, it waits for Play." },
        { name: "format", type: "Intl.NumberFormatOptions", description: "How to write the numbers." },
        { name: "loading", type: "boolean", default: "false", description: "Shows gray shapes, also when series or moments are missing." },
        { name: "failed", type: "boolean", default: "false", description: "Says that loading did not work." },
        { name: "onRetry", type: "() => void", description: "Adds a button to try again when loading failed." },
        { name: "locale", type: "string", default: '"en-US"', description: "The language for numbers and lists. The sentences are in English, in chart-replay-story.ts." },
      ],
    },
    { name: "tell", description: "In chart-replay-story.ts. Writes the sentence for a moment. Change or translate it there." },
  ],
  keyboard: [
    { keys: "Tab", action: "Moves through the rows, the moment, Play, Next change and the speed." },
    { keys: "Enter or Space", action: "On a row: follows it. On Play: plays, or stops at the closest moment." },
    { keys: "Arrow left and right", action: "On the line: one moment back or on." },
    { keys: "Home and End", action: "On the line: the first and the last moment." },
  ],
  accessibility: [
    "It only starts by itself with playInView, once, and never with reduced motion. Play goes to Stop, and it ends at the last moment and offers Replay.",
    "With reduced motion, Play shows one moment after the other without any movement in between.",
    "The line is a slider. It says the moment and the sentence. While it plays nothing is read out, and after Stop the sentence of that moment is.",
    "The followed row is bold and the only one with a color. The place is a number in front of every row.",
    "All numbers are in a table that only screen readers get.",
  ],
  aiNotes: [
    "Pass follow when people came for one of them, such as their own product.",
    "Each values list needs as many numbers as there are moments, in the same order.",
    "Use null, not 0, when something was not there yet. A zero is ranked last.",
    "Numbers below zero have no bar. Use a line chart for them.",
    "The bars share one scale for the whole time. Do not change it to the largest of each moment, or bars grow while numbers fall.",
    "It opens at the last moment, and Play then starts from the first one. Use playInView where the way there is the point, such as in a report. Leave it out on a page people open every day.",
    "A dozen to about sixty moments work well. With thousands of days, add them up to months first.",
    "More than eight series are ranked, but only eight rows show. The followed one always has a row.",
  ],
  related: ["bar-chart-race", "bar-chart", "line-chart", "activity-heatmap", "metric-explorer", "sparkline"],
};
