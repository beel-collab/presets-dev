import type { ComponentDocs } from "./types";

export const meetingFinder: ComponentDocs = {
  name: "meeting-finder",
  whenToUse: ["Finding a time for people in different time zones, with their calendars in view.", "Showing what a time means for each person, before anyone gets an invite."],
  whenNotToUse: [
    "A calendar with everything in it. Use the week calendar.",
    "One moment that one person chooses. Use a date and time picker.",
    "Only a day. Use a date picker or a calendar.",
    "Asking people to join a team. Use invite people.",
  ],
  examples: [
    {
      title: "Meeting finder",
      description: "Write what you need, such as “an hour with Paige on Tuesday, before noon”. Take away what does not matter, or drag the meeting over the lines and watch each clock.",
      file: "examples/meeting-finder/basic.tsx",
    },
  ],
  parts: [
    {
      name: "MeetingFinder",
      props: [
        { name: "title", type: "string", description: "What the meeting is about." },
        { name: "people", type: "MeetingPerson[]", description: "Leave it out while you load. id, name, timeZone and busy, and when you have them you, mayCome, hours, workdays and src. Leave busy out when the calendar is not shared." },
        { name: "from", type: "string", description: 'The first day to look at, such as "2027-03-15".' },
        { name: "days", type: "number", default: "5", description: "How many days to look at. Up to seven fit well." },
        { name: "earliest", type: "string", description: "No time before this moment is suggested. Pass the time now when the first day is today." },
        { name: "lengths", type: "number[]", default: "[30, 45, 60, 90]", description: "Minutes people can choose from, in steps of 15." },
        { name: "defaultLength", type: "number", default: "45", description: "The length it starts with. One of lengths." },
        { name: "onAsk", type: "(text: string) => MeetingWish | Promise<MeetingWish>", description: "Shows a field where people write what they need. Give back what it means. readWish(text, people) reads usual English words without an AI. Throw an error when it did not work." },
        { name: "defaultAsk, defaultWish", type: "string, MeetingWish", description: "What the field starts with, and what it means." },
        { name: "onBook", type: "(meeting: Meeting) => Promise<unknown>", description: "Books it: start and end as exact moments, and the ids in required and optional. Throw an error when it did not work." },
        { name: "onCancel", type: "(meeting: Meeting) => Promise<unknown>", description: "Takes the booking back. Without it, there is no button for that. Throw an error when it did not work." },
        { name: "locale", type: "string", default: '"en-US"', description: "The language for days and times, and 12 or 24 hours." },
        { name: "loading", type: "boolean", default: "false", description: "Shows gray shapes, also when people is missing." },
      ],
    },
    {
      name: "MeetingWish",
      description: "What people asked for. A type, so a model can write it. Leave out what they did not say.",
      props: [
        { name: "minutes", type: "number", description: "How long. It goes up to the next quarter of an hour." },
        { name: "required, optional", type: "string[]", description: "Ids of people. With required, everyone else becomes optional." },
        { name: "days, notDays", type: "number[]", description: "Only these days of the week, or never these. 0 is Sunday." },
        { name: "after, before", type: "string", description: 'It starts at this time or later, and is over by this time, such as "13:00".' },
      ],
    },
    { name: "bestTimes", description: "In meeting-finder-times.ts. The rule for good times. Costs are in minutes, so you can change what matters more." },
  ],
  keyboard: [
    { keys: "Left / Right arrow", action: "On the time: 15 minutes earlier or later." },
    { keys: "Page up / Page down", action: "On the time: one hour later or earlier." },
    { keys: "Home / End", action: "On the time: the first or last time in the picture." },
    { keys: "Enter / Space", action: "Chooses a suggested time or a day, and switches a person between required and optional." },
  ],
  accessibility: [
    "The time is a slider. It says the time and the reason, such as “Everyone is free, early for Sam”.",
    "Each line says in words when that person is busy, and what the chosen time is on their clock.",
    "Busy time has stripes, so nothing depends on color.",
    "What was understood is read out with the number of times that fit. When a part is taken away, the focus goes to the field.",
    "After booking, the focus stays on the same button, which now takes the booking back.",
  ],
  aiNotes: [
    "After onBook, the block says that everyone gets an invite. So send the invites there, and throw when that did not work.",
    "On a phone the hours stay at the top while people scroll. Under a sticky site header, set the CSS variable --header-height to the height of that header.",
    "For onAsk with a model, send the text with the ids and names of the people, and ask for a MeetingWish as JSON. Check that the ids exist. Give back an empty object when nothing was clear, and the block asks for more words.",
    "readWish only knows English. For another language, use a model.",
    "from is a day such as the one of today or next Monday, on the clock of the person who looks. The example has a fixed week.",
    "busy needs exact moments with Z or an offset, such as 2027-03-16T10:00:00Z. Without an offset, each browser reads them differently.",
    "timeZone needs a name like America/New_York, not EST or +01:00. Only the name knows about daylight saving.",
    "Mark one person with you. All times are on that clock. Without it, the first person counts.",
    "Load free and busy times only, not the titles of meetings. People who look do not need to know them.",
    "Check the calendars again on your server when it is booked. Somebody can be busy by then.",
    "A meeting stays on one day of your clock and can be two hours before or three hours after working hours. Change mostEarly and mostLate in meeting-finder-times.ts.",
    "Keep people the same between renders, for example with state. A new array works, but counts everything again.",
  ],
  related: ["week-calendar", "time-dial", "date-time-picker", "calendar", "invite-people", "avatar"],
};
