import type { InsightRow, InsightView } from "@/components/presets/insight-card-parts";

// Sample content: messages and minutes waited, by hour and channel, in eight weeks.
const days = ["Mon", "Tue", "Wed", "Thu", "Fri"];
const hours = ["8 am", "9 am", "10 am", "11 am", "12 pm", "1 pm", "2 pm", "3 pm", "4 pm"];
const channels = [
  { name: "Email", part: 0.5, slower: 1.06 },
  { name: "Chat", part: 0.3, slower: 0.94 },
  { name: "Form", part: 0.2, slower: 1 },
];
const usual = { hours: [9, 11, 11, 10, 8, 9, 10, 9, 8], wait: [8.4, 9.2, 9.6, 8.7] };
const monday = { hours: [17, 33, 30, 24, 11, 10, 9, 8, 7], wait: [21, 24, 6, 26, 19, 58, 23, 25] };

export const sampleRows: InsightRow[] = Array.from({ length: 8 }, (_, week) => week).flatMap((week) =>
  days.flatMap((day, place) =>
    hours.flatMap((hour, step) =>
      channels.map(({ name, part, slower }) => {
        const date = new Date(Date.UTC(2026, 9, 26 + week * 7 + place)).toISOString().slice(0, 10);
        const wave = 1 + 0.12 * Math.sin(week * 2.1 + place * 1.3 + step);
        const count = Math.round((day === "Mon" ? monday : usual).hours[step] * part * wave);
        const wait = day === "Mon" ? monday.wait[week] : usual.wait[place - 1];
        return { by: { day, date, hour, channel: name }, count, amount: Math.round(count * wait * slower * wave) };
      }),
    ),
  ),
);

const names = { Mon: "Monday", Tue: "Tuesday", Wed: "Wednesday", Thu: "Thursday", Fri: "Friday" };

// Sample content. Your AI writes these. It never writes a number, only the places where numbers go.
export const sampleViews: InsightView[] = [
  {
    id: "day",
    question: "What stands out?",
    chart: "Minutes until the first answer, by day",
    by: "day",
    value: "average",
    finding: "highest",
    text: "On {bar}, people wait {value} minutes for a first answer. On the other days it takes {rest}.",
    otherwise: "No day stands out. {bar} is the slowest with {value} minutes, and the other days take {rest}.",
    restName: "Other days",
    names,
    why: ["messages", "hour", "channel"],
  },
  {
    id: "every",
    question: "Every Monday?",
    chart: "Minutes until the first answer, each Monday",
    by: "date",
    only: { day: "Mon" },
    value: "average",
    finding: "above",
    text: "{count} of {total} Mondays were slower than the other days, which take {rest} minutes.",
    otherwise: "No. Only {count} of {total} Mondays were slower than the other days, which take {rest} minutes.",
    restName: "Other days",
  },
  {
    id: "messages",
    question: "More messages?",
    chart: "Messages in eight weeks, by day",
    by: "day",
    value: "count",
    finding: "highest",
    text: "{bar} brings {times} times as many messages: {value}, and {rest} on each of the other days.",
    otherwise: "No day brings many more messages. {bar} has the most with {value}, and the other days have {rest} each.",
    restName: "Other days",
    names,
  },
  {
    id: "hour",
    question: "At what time?",
    chart: "Messages on Mondays, by the hour they came in",
    by: "hour",
    only: { day: "Mon" },
    value: "count",
    finding: "stretch",
    text: "{share} of Monday’s messages come in the hours from {from} to {to}.",
    otherwise: "Monday’s messages are spread over the day. It takes the hours from {from} to {to} to get {share} of them.",
  },
  {
    id: "channel",
    question: "Just one channel?",
    chart: "Minutes until the first answer on Mondays, by channel",
    by: "channel",
    only: { day: "Mon" },
    value: "average",
    finding: "highest",
    text: "Mostly {bar}. It takes {value} minutes, and the other channels take {rest}.",
    otherwise: "On Mondays every channel is slow: {bar} takes {value} minutes, and the others take {rest}.",
    restName: "Others",
  },
];
