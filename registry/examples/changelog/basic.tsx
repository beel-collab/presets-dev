import { Changelog, type ChangelogEntry } from "@/components/presets/changelog";

// Sample content: the news of a platform for AI agents, the newest first.
const sampleEntries: ChangelogEntry[] = [
  {
    id: "side-by-side",
    date: "2026-12-18",
    title: "Run two agents on one task",
    text: "Not sure who does it better? Give the same task to two agents, look at both changes, and keep one.",
    changes: [
      { kind: "new", text: "Start up to four agents on the same task." },
      { kind: "better", text: "The bill lists the cost of each run on its own." },
      { kind: "fixed", text: "A run that you stopped no longer counts as failed." },
    ],
  },
  {
    id: "fast-logs",
    date: "2026-12-11",
    title: "Logs open three times faster",
    text: "Long runs took up to six seconds to open. Now they open in two, also on a phone.",
    changes: [
      { kind: "better", text: "The next part loads before you scroll to it." },
      { kind: "fixed", text: "A run over midnight shows on both days." },
    ],
  },
  {
    id: "quiet-hours",
    date: "2026-11-27",
    title: "Quiet hours for agents",
    text: "Choose when agents may not write to you. Their questions wait, and arrive together in the morning.",
    changes: [
      { kind: "new", text: "Set quiet hours for each project in its settings." },
      { kind: "new", text: "Let urgent questions through, such as a failed release." },
    ],
  },
  {
    id: "limits",
    date: "2026-11-05",
    title: "A limit for every project",
    text: "Say how much a project may cost in a month. We warn you at 80 percent, and stop at the limit.",
    changes: [
      { kind: "new", text: "A report of all costs for each month." },
      { kind: "fixed", text: "Failed runs no longer count toward the limit." },
    ],
  },
  {
    id: "order",
    date: "2026-10-16",
    title: "Tasks in the right order",
    text: "Drag a task to where you want it. Agents take the one on top first.",
    changes: [{ kind: "better", text: "Large repositories are ready in the background." }],
  },
];

export default function ChangelogBasic() {
  // The day comes from the account of a made-up person.
  return <Changelog entries={sampleEntries} lastVisit="2026-12-04" />;
}
