import { nextRuns, type ScheduleCalls, type ScheduledTask, type TaskRun, type When } from "@/components/presets/agent-schedules-when";

const wait = (time: number) => new Promise((resolve) => setTimeout(resolve, time));

// Stands in for your server. It takes a moment and always works.
export const scheduleCalls: ScheduleCalls = {
  async runNow() {
    await wait(2600);
    return { state: "done", text: "Nothing new since the last time.", seconds: 3 };
  },
  setPaused: () => wait(400),
  async save(draft, id) {
    await wait(700);
    return id ?? `task-${draft.name}-${Date.now()}`;
  },
  remove: () => wait(600),
};

// Sample content from here on: a software team on the afternoon of December 24, 2026.
export const sampleNow = "2026-12-24T13:20:00Z";
const berlin = "Europe/Berlin";

/** Past runs that fit the schedule. The first text is of the newest run, the others are used in turn. Some runs failed. */
function past(when: When, timeZone: string, since: string, texts: string[], failed: Record<string, string> = {}, until = sampleNow): TaskRun[] {
  return nextRuns(when, timeZone, Date.parse(since), 200, Date.parse(until))
    .reverse()
    .map((run, index) => {
      const at = new Date(run).toISOString();
      const problem = failed[at.slice(0, 16)];
      return { id: at, at, state: problem ? "failed" : "done", text: problem ?? texts[index < texts.length ? index : 1 + ((index - 1) % (texts.length - 1))], seconds: problem ? 31 : 12 + ((index * 7) % 23) };
    });
}

const daily: When = { kind: "day", time: "08:00" };
const hourly: When = { kind: "hours", every: 1 };
const packages: When = { kind: "week", days: [1, 4], time: "06:30" };
const plan: When = { kind: "week", days: [5], time: "09:00" };
const lastDay: When = { kind: "month", day: 31, time: "17:00" };
const wednesday: When = { kind: "week", days: [3], time: "10:00" };

export const sampleTasks: ScheduledTask[] = [
  {
    id: "errors",
    name: "Sum up yesterday’s errors",
    job: "Read yesterday’s errors in Sentry. Write five lines to the team channel in Slack: how many, what is new, who sees them, and what to fix first.",
    when: daily,
    timeZone: berlin,
    runs: past(daily, berlin, "2026-11-25T12:00:00Z", ["34 errors, 2 of them new. Start with photo uploads, because 19 people saw that one.", "41 errors, none of them new. Most come from sessions that ran out.", "28 errors. A quiet day."]),
  },
  {
    id: "packages",
    name: "Update our packages",
    job: "Look for new versions of our packages. Put the small updates into one pull request on GitHub, and tell me about the big ones.",
    when: packages,
    timeZone: berlin,
    runs: past(packages, berlin, "2026-10-05T12:00:00Z", ["6 small updates are in pull request #488, and all tests pass.", "Everything is up to date.", "One small update went in, and all tests pass."], {
      "2026-12-24T05:30": "The key of the agent ran out on December 23, so it could not open a pull request. Give it a new key, then run it again.",
    }),
  },
  {
    id: "issues",
    name: "Answer new issues",
    job: "Look for new issues on GitHub. Write an answer to each one and put it into the approval queue. Do not send anything yourself.",
    when: hourly,
    timeZone: berlin,
    runs: past(hourly, berlin, "2026-12-20T12:00:00Z", ["No new issues.", "One new issue, and one answer for you to approve.", "No new issues.", "No new issues."], { "2026-12-24T03:00": "The connection was lost. The next run was fine." }),
  },
  {
    id: "plan",
    name: "Send the week plan to New York",
    job: "Take the plan for next week from the calendar, and send it to the team in New York in English.",
    when: plan,
    timeZone: "America/New_York",
    runs: past(plan, "America/New_York", "2026-09-15T12:00:00Z", ["Sent to 6 people.", "Sent to 5 people."]),
  },
  {
    id: "costs",
    name: "Explain what our servers cost",
    job: "Read this month’s bills for servers, storage and AI models. Write down what went up, and why.",
    when: lastDay,
    timeZone: berlin,
    runs: past(lastDay, berlin, "2026-08-01T12:00:00Z", ["€2,640 in all, €310 more than in October. Most of it is storage for photos.", "€2,330 in all, €60 less than in September.", "€2,390 in all, €40 more than in August.", "€2,350 in all, the same as in July."]),
  },
  {
    id: "notes",
    name: "Draft the release notes",
    job: "Write a first version of the release notes from the pull requests we merged this week. Keep it under 200 words.",
    when: wednesday,
    timeZone: berlin,
    paused: true,
    runs: past(wednesday, berlin, "2026-10-01T12:00:00Z", ["A draft with 164 words is in Notion.", "A draft with 188 words is in Notion.", "A draft with 141 words is in Notion."], {}, "2026-12-17T12:00:00Z"),
  },
];
