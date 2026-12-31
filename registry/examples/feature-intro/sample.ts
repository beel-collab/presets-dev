import { after, type Group, type Plan, type Point } from "@/components/presets/feature-intro-days";

// Sample content: a team that looks for a day.
const days = [
  { short: "Mon", name: "Monday", date: 11 },
  { short: "Tue", name: "Tuesday", date: 12 },
  { short: "Wed", name: "Wednesday", date: 13 },
  { short: "Thu", name: "Thursday", date: 14 },
  { short: "Fri", name: "Friday", date: 15 },
];
const people = [
  { id: "lena", name: "Lena Hoff" },
  { id: "owen", name: "Owen Adams" },
  { id: "paige", name: "Paige Nash" },
  { id: "sam", name: "Sam Ortiz" },
  { id: "mira", name: "Mira Solberg" },
];

export const group: Group = { title: "Design review", people, month: "January", days };

const never = days.map(() => false);
const asked: Plan = {
  can: {
    lena: [true, true, false, true, false],
    owen: [false, true, true, false, true],
    paige: [true, true, false, true, false],
    sam: [false, false, true, true, true],
    mira: never,
  },
  open: ["mira"],
  must: [],
};

const first: Point = {
  title: "Everyone answers in one place",
  text: "Send one link. People press the days they can, and the best day finds itself.",
  start: asked,
  presses: [{ day: ["mira", 0] }, { day: ["mira", 3] }],
};
const second: Point = {
  title: "Some people have to be there",
  text: "No review without the person who decides. Press a name, and only days with that person count.",
  start: after(group, first),
  presses: [{ must: "owen" }],
};
const third: Point = {
  title: "One press, and it is planned",
  text: "Those who can come get an invitation. The others hear that it goes on without them.",
  start: after(group, second),
  presses: [{ plan: true }],
};
export const points: [Point, ...Point[]] = [first, second, third];
