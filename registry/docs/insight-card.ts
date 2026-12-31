import type { ComponentDocs } from "./types";

export const insightCard: ComponentDocs = {
  name: "insight-card",
  whenToUse: [
    "An AI found something in the numbers, and people have to be able to see why it is true.",
    "A report or a dashboard should start with one sentence, and let people ask the next question.",
  ],
  whenNotToUse: [
    "People look for something themselves, by day and by group. Use metric-explorer.",
    "Many things side by side, to find the one that is different. Use small-charts.",
    "One number at a glance. Use stat-card.",
    "An answer that comes from texts. Use sources or ai-search.",
  ],
  examples: [
    {
      title: "Insight card",
      description: "The finding, its reasons with a small chart each, and what is not the reason. Press a bar to leave it out: the sentence is written again. Press a number to see how it was worked out.",
      file: "examples/insight-card/basic.tsx",
    },
  ],
  parts: [
    {
      name: "InsightCard",
      props: [
        { name: "title", type: "string", description: "What the numbers are about." },
        { name: "period", type: "string", description: 'The time the rows are from, such as "Oct 26 to Dec 18".' },
        { name: "rows", type: "InsightRow[]", description: "Leave it out while you load. The numbers. Every bar, line and word is worked out from them." },
        { name: "views", type: "InsightView[]", description: "Leave it out while you load. The finding first, then the follow-up questions." },
        { name: "units", type: "{ count, amount }", description: 'What you count, and what is added up for it, such as { count: "messages", amount: "minutes" }.' },
        { name: "defaultView", type: "string", description: "The id of the view to start with. Without it, the first one." },
        { name: "loading", type: "boolean", default: "false", description: "Shows gray shapes, also when rows or views are missing." },
        { name: "onRetry", type: "() => void", description: "Pass it only when loading did not work. It adds a “Try again” button." },
        { name: "locale", type: "string", default: '"en-US"', description: "How numbers and days are written." },
        { name: "className", type: "string", description: "Changes the outer box." },
      ],
    },
    {
      name: "InsightRow",
      description: "Something you counted. Data, not a component.",
      props: [
        { name: "by", type: "Record<string, string>", description: 'What the row can be split by, such as { day: "Mon", date: "2026-11-30" }.' },
        { name: "count, amount", type: "number", description: "Such as 12 messages and 310 minutes. Amounts may be 0 when you only count." },
      ],
    },
    {
      name: "InsightView",
      description: "One question about the rows. Plain data, so a model can write it.",
      props: [
        { name: "id, question, chart", type: "string", description: "chart says what the bars show." },
        { name: "by, only", type: "string, Record<string, string>", description: 'What the bars are split by, and which rows to use, such as { day: "Mon" }.' },
        { name: "value", type: '"average" | "count"', description: "average is amount divided by count." },
        { name: "finding", type: '"highest" | "lowest" | "stretch" | "above"', description: "One bar against the others, the shortest stretch with half of everything, or how many bars are above the rest." },
        { name: "text", type: "string", description: "The sentence with places for numbers. highest and lowest: {bar}, {value}, {rest}, {times}. stretch: {from}, {to}, {share}. above: {count}, {total}, {rest}." },
        { name: "otherwise", type: "string", description: "The sentence for when the numbers do not show it." },
        { name: "restName, names", type: "string, Record<string, string>", description: 'What the line in the chart is, and longer names for the sentence, such as { Mon: "Monday" }.' },
        { name: "why", type: "string[]", description: "The ids of the views that explain this one. Each shows its sentence and a small chart. The numbers decide if it stands under “Why” or under “Not the reason”." },
      ],
    },
  ],
  keyboard: [
    { keys: "Tab", action: "Goes through the numbers of the sentence, the bars and the questions." },
    { keys: "Enter or Space", action: "On a number: shows how it was worked out. On a bar: leaves it out, or puts it back. On a reason or a question: changes the view." },
  ],
  accessibility: [
    "After each press on a bar or a question, the new sentence is read out.",
    "The small charts are only for the eye. The sentence next to each has the same numbers.",
    "Every bar is a button that says its number and its name, so the chart can be read without seeing it.",
    "The bars of the finding differ by color and by bold text. A bar that is left out has a dashed line and crossed out text.",
    "With reduced motion the bars jump to their new size.",
  ],
  aiNotes: [
    "Let your model write only the words of a view and pick by, only, value and finding. It must not write numbers: the card puts them in. That is why the sentence and the chart cannot disagree.",
    "Check the answer of the model before you pass it: by and only have to be names that your rows have, and the texts may only use the places of their finding.",
    "highest and lowest need a gap of 20% or more, stretch has to fit in half of the bars, and above needs three out of four. Otherwise the card shows the otherwise sentence, so always write a good one.",
    "Texts must stay true when people leave out bars. Do not write a name such as Monday where {bar} can change.",
    "Send rows that are already added up, such as one for each hour and channel. A few thousand are fine. Bars come in the order of the rows. Up to 9 fit on a phone, 12 on a wide page. Keep their names short, such as Jan, and give the long ones in names.",
    "Averages are worked out from the sums, not from other averages. Send count and amount, never a finished average.",
    "A reason is a view too, so it needs its own numbers. Do not let the model write a reason that is not in the rows.",
    "Give two or three ids in why, also one that people would guess but that is not true. It saves them the search. Its otherwise sentence is what they read then.",
  ],
  related: ["metric-explorer", "small-charts", "stat-card", "bar-chart", "sources"],
};
