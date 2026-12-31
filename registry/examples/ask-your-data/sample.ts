import type { AskData, DataAnswer } from "@/components/presets/ask-your-data";

/** Stands in for your server. It knows three questions about a platform for software teams, and works out every number from the sample rows. */
export const ask: AskData = async ({ question, choices, signal }) => {
  await new Promise((done) => setTimeout(done, 1100));
  signal.throwIfAborted();
  return answerFor(question, choices);
};

// Sample content from here on: who signed up and deployed in an average week.
const days = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];
const long: Record<string, string> = { Mon: "Monday", Tue: "Tuesday", Wed: "Wednesday", Thu: "Thursday", Fri: "Friday", Sat: "Saturday", Sun: "Sunday" };
const places: Record<string, { signUps: number[]; deployments: number[] }> = {
  Website: { signUps: [214, 268, 251, 232, 176, 82, 74], deployments: [96, 121, 128, 109, 71, 30, 25] },
  "Command line": { signUps: [96, 131, 124, 118, 87, 45, 41], deployments: [68, 92, 97, 84, 59, 31, 26] },
};
const weeks: Record<string, number> = { "Last 4 weeks": 1.095, "Last 12 weeks": 1, "This year": 0.82 };
/** What to look for in the table, by the name of the choice. */
const times: Record<string, string> = { "Last 4 weeks": "day >= CURRENT_DATE - INTERVAL '4 weeks'", "Last 12 weeks": "day >= CURRENT_DATE - INTERVAL '12 weeks'", "This year": "day >= DATE_TRUNC('year', CURRENT_DATE)" };
/** All sign-ups of the last 12 weeks, week by week. */
const signUps = [1720, 1760, 1745, 1830, 1870, 1905, 1960, 1985, 2040, 2090, 2155, 2210];
const number = (value: number) => Math.round(value).toLocaleString("en-US");

const best = "Which day brings the most sign-ups?";
const change = "Do more people sign up each week?";
const tickets = "Which support tickets take the longest?";

export function answerFor(question: string, choices: Record<string, string> = {}): DataAnswer {
  if (/ticket|long/i.test(question)) {
    const rows: [string, number][] = [["Single sign-on", 84], ["Failed deployments", 62], ["Custom domains", 41], ["Invoices", 22], ["Seats", 14]];
    return {
      text: "Tickets about single sign-on take the longest, about 84 minutes. That is almost four times as long as tickets about invoices.",
      result: { title: "Minutes for one ticket, average", columns: [{ name: "Topic" }, { name: "Minutes" }], rows, highlight: "Single sign-on" },
      steps: ["Took the 412 tickets of the last 12 weeks that are closed.", "Counted the minutes that someone worked on them.", "Worked out the average for each topic."],
      more: [best, change],
    };
  }
  if (/each week|more people|grow/i.test(question)) {
    const [first, last] = [signUps.slice(0, 4), signUps.slice(-4)].map((some) => some.reduce((sum, one) => sum + one, 0) / some.length);
    return {
      text: `Yes. The last four weeks brought ${number(last)} sign-ups each on average, ${Math.round((last / first - 1) * 100)}% more than the first four.`,
      result: { title: "Sign-ups by week, website and command line", view: "line", columns: [{ name: "Week" }, { name: "Sign-ups" }], rows: signUps.map((value, index) => [`Week ${index + 1}`, value]) },
      steps: ["Took all sign-ups of the last 12 weeks, without test accounts.", "Added up each week.", "Compared the average of the last four with the first four."],
      more: [best, tickets],
    };
  }
  if (!/day|most/i.test(question)) return { text: "This example only knows three questions about the product.", result: { title: "", columns: [], rows: [] }, more: [best, change, tickets] };
  const pick = { measure: choices.measure ?? "Sign-ups", place: choices.place ?? "Both places", time: choices.time ?? "Last 12 weeks" };
  const isSignUps = pick.measure === "Sign-ups";
  const from = pick.place === "Both places" ? Object.values(places) : [places[pick.place]];
  const rows = days.map((day, index): [string, number] => [day, Math.round(from.reduce((sum, place) => sum + place[isSignUps ? "signUps" : "deployments"][index], 0) * weeks[pick.time])]);
  const total = rows.reduce((sum, [, value]) => sum + value, 0);
  const [day, value] = rows.reduce((top, row) => (row[1] > top[1] ? row : top));
  const share = Math.round((value / total) * 100);
  return {
    text: isSignUps ? `${long[day]} brings the most sign-ups, ${number(value)} in an average week. That is ${share}% of the week.` : `Most people deploy for the first time on ${long[day]}, ${number(value)} in an average week. That is ${share}% of the week.`,
    result: { title: `${pick.measure}, average week`, columns: [{ name: "Day" }, { name: pick.measure }], rows, highlight: day },
    choices: [
      { id: "measure", label: "What is counted", value: pick.measure, options: ["Sign-ups", "First deployments"] },
      { id: "place", label: "Where from", value: pick.place, options: ["Both places", ...Object.keys(places)] },
      { id: "time", label: "Time", value: pick.time, options: Object.keys(weeks) },
    ],
    steps: [
      `Took all ${isSignUps ? "sign-ups" : "first deployments"}, without test accounts: ${pick.place === "Both places" ? "website and command line" : pick.place.toLowerCase()}, ${pick.time.toLowerCase()}.`,
      "Added them up for each weekday, and divided by the number of weeks.",
      `Divided ${long[day]} by the whole week: ${number(value)} of ${number(total)} is ${share}%.`,
    ],
    query: { lang: "sql", code: `SELECT weekday, COUNT(*) / COUNT(DISTINCT week) AS average\nFROM ${isSignUps ? "sign_ups" : "first_deployments"}\nWHERE is_test = false\n  AND ${times[pick.time]}${pick.place === "Both places" ? "" : `\n  AND place = '${pick.place.toLowerCase()}'`}\nGROUP BY weekday\nORDER BY weekday;` },
    more: [change, tickets],
  };
}

export const suggestions = [best, change, tickets];
export const first = { question: best, answer: answerFor(best) };
