import type { ComponentDocs } from "./types";

export const agentSchedules: ComponentDocs = {
  name: "agent-schedules",
  whenToUse: ["Work that an AI agent does again and again by itself, such as a summary each morning, with its results and its next runs."],
  whenNotToUse: [
    "Work that people start by hand and wait for. Use agent tasks.",
    "One task with all its steps. Use agent run.",
    "Saying yes or no to what an agent wants to do. Use an approval queue.",
    "Appointments of people. Use the week calendar.",
  ],
  examples: [
    {
      title: "Agent schedules",
      description: "Press New task and write when it should run in your own words, such as mon and thu 9:30. Try New York as the time zone too.",
      file: "examples/agent-schedules/basic.tsx",
    },
  ],
  parts: [
    {
      name: "AgentSchedules",
      props: [
        { name: "tasks", type: "ScheduledTask[]", description: "Leave it out while you load. Each with id, name, job, when, timeZone, paused and runs, newest run first. The last 24 runs are bars, as high as their seconds." },
        { name: "calls", type: "ScheduleCalls", description: "Your server calls. runNow(id) resolves with state, text and seconds when the run is over. save(draft, id) gives back the id, and has no id for a new task. The others are setPaused(id, paused) and remove(id). Throw an error when one did not work." },
        { name: "timeZone", type: "string", description: "The clock of the person who looks, such as Europe/Berlin. Times are written on it." },
        { name: "now", type: "string", description: "The moment it is now. Leave it out, and it follows the clock of the browser." },
        { name: "loading", type: "boolean", default: "false", description: "Shows gray shapes, also when tasks is missing." },
        { name: "locale", type: "string", default: '"en-US"', description: "For dates and times, and for 12 or 24 hours. The words of a schedule are English." },
      ],
    },
    {
      name: "When",
      description: "The schedule of a task, on the clock of its timeZone. Not a component.",
      props: [
        { name: '"day"', type: "{ time }", description: "Every day. Times are like 08:00." },
        { name: '"week"', type: "{ days, time }", description: "On some days of the week. 0 is Sunday." },
        { name: '"month"', type: "{ day, time }", description: "On one day of the month. A month without that day uses its last one, so 31 is always the last day." },
        { name: '"hours"', type: "{ every }", description: "Every 1, 2, 3, 4, 6, 8 or 12 hours, from midnight on." },
      ],
    },
  ],
  keyboard: [
    { keys: "Enter or Space", action: "On a task: opens or closes it. On its switch: turns it on or off." },
    { keys: "Enter", action: "In the form: saves it, except in the large text field." },
    { keys: "Up / Down arrow", action: "In the time zone field: moves through the cities." },
    { keys: "Escape", action: "Closes the form without saving." },
  ],
  accessibility: [
    "The bars are only for the eyes. How many runs failed and the next run stand there in words, and the open task lists the last and the next runs.",
    "The switch is a real switch with the name of the task. When the server does not take the change, it goes back and says so.",
    "Starting, ending, pausing and saving are read out.",
    "After saving, the focus is on the task. After deleting, it is on the title.",
    "On phones the form does not put the focus into a field by itself, because that would open the keyboard.",
  ],
  aiNotes: [
    "calls has to save on your server. This page never starts a task by itself: a job on your server has to.",
    "Work out the runs on your server with nextRuns from agent-schedules-when.ts, so both agree. Do not turn it into a cron line in UTC, or it is one hour off for half of the year.",
    "When the clocks jump over a time in spring, that run comes as much later as they jump. A time that comes twice in fall counts once, and only a task for every hour runs in both.",
    "Pass the time zone of the person, for example from their profile or Intl.DateTimeFormat().resolvedOptions().timeZone in the browser. It also is the first choice for new tasks.",
    "Start each run once. Save the moment it was due with the run and refuse a second one, or two servers do the work twice.",
    "A failed run needs a text that says why, and what people can do, in plain words. The newest one opens by itself.",
    "Nobody watches these runs. Let the agent ask first before it sends, pays or deletes, with an approval queue.",
    "readWhen reads English only and never guesses. It says what it did not understand.",
  ],
  related: ["agent-tasks", "agent-run", "approval-queue", "tool-servers", "date-time-picker"],
};
