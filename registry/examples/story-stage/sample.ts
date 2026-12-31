import type { Story } from "@/components/presets/story-stage";

export const stories: Story[] = [
  {
    company: "Fjord Bank",
    kind: "Banking",
    quote: "A release used to take a whole evening and six people on a call. Today I press one button and go to lunch.",
    person: "Elena Marsh",
    role: "Head of Platform",
    measure: { label: "Time for one release", unit: "minutes", before: 180, now: 12 },
    tone: "blue",
  },
  {
    company: "Shaw Health",
    kind: "Online care",
    quote: "When something breaks, the agent has read the logs before I have opened my laptop. I only check what it found.",
    person: "Jonas Weber",
    role: "On-call lead",
    measure: { label: "Finding the cause of an error", unit: "minutes", before: 95, now: 12 },
    tone: "green",
  },
  {
    company: "Nordlys Studio",
    kind: "Design and code",
    quote: "Nobody asks me for a new screenshot anymore. They open the link, and the link is right.",
    person: "Tomas Reyes",
    role: "Developer",
    measure: { label: "Emails about one page", unit: "emails", before: 60, now: 4 },
    tone: "purple",
  },
  {
    company: "Harbor Finance",
    kind: "Payments",
    quote: "I wanted my Sundays back. I have had every single one since March.",
    person: "Anna Knight",
    role: "CTO",
    measure: { label: "Updates by hand on a Sunday", unit: "hours", before: 5, now: 0 },
    tone: "orange",
  },
];
