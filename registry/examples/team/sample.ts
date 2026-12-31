import type { TeamPerson } from "@/components/presets/team";
import { photos } from "./photos";

/** Close to the face, so all pictures look alike. */
const picture = (photo: (width: number, height: number) => string, alt: string) => ({ src: photo(560, 700), alt });

// Sample content: a company that makes a platform for software teams.
export const people: TeamPerson[] = [
  {
    name: "Owen Adams",
    picture: picture(photos.owen, "A person with a short beard and a white shirt in a large hall"),
    role: "Platform",
    about: "Owen keeps the servers running and moved all of them to new regions without a minute offline. If your build gets faster and you did nothing, it was probably Owen.",
    facts: [{ label: "Here since", value: "2021" }, { label: "Good to ask about", value: "Slow builds, databases, load tests" }],
    email: "owen@presets.example",
  },
  {
    name: "Paige Nash",
    picture: picture(photos.paige, "A smiling person with dark curls in front of a gray wall"),
    role: "Support and docs",
    about: "Paige reads every question that comes in and rewrites a guide when two people ask the same thing. Most of our help pages started as one of those answers.",
    facts: [{ label: "Here since", value: "2022" }, { label: "Good to ask about", value: "First steps, billing, moving a project" }],
    email: "paige@presets.example",
  },
  {
    name: "Sam Ortiz",
    picture: picture(photos.sam, "A smiling person in a green shirt in front of a wooden wall"),
    role: "Agents",
    about: "Sam builds the part that lets agents work on your code and stops them before they do too much. Every new agent works on our own projects for a month first.",
    facts: [{ label: "Here since", value: "2023" }, { label: "Good to ask about", value: "Permissions, evals, long runs" }],
  },
  {
    name: "Mira Solberg",
    picture: picture(photos.mira, "A smiling person with long dark hair beside a window"),
    role: "Design",
    about: "Mira draws the dashboard and takes things out of it every week. Before a page goes live, five customers have tried it with Mira on a call.",
    facts: [{ label: "Here since", value: "2022" }, { label: "Good to ask about", value: "Dark mode, charts, tests with users" }],
    email: "mira@presets.example",
  },
];
