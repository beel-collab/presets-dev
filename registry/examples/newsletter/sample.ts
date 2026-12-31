import type { NewsletterProps } from "@/components/presets/newsletter";
import type { Topic } from "@/components/presets/newsletter-letter";
import { photos } from "@/registry/examples/cover-flow/photos";

const stamp = photos.lake(192, 228);

// Sample content: letters to the developers who use a platform.
export const topics: Topic[] = [
  { id: "new", label: "What is new", tint: "green", icon: "M12 3l2.5 6.5L21 12l-6.5 2.5L12 21l-2.5-6.5L3 12l6.5-2.5z" },
  { id: "guide", label: "Guides", tint: "orange", icon: "M12 6.5C10 5 7 4.5 3.5 5v13c3.5-.5 6.5 0 8.5 1.5 2-1.5 5-2 8.5-1.5V5C17 4.5 14 5 12 6.5zM12 6.5v13" },
  { id: "inside", label: "Behind it", tint: "blue", icon: "M4 5h16v14H4zM8 9.5l2.5 2.5L8 14.5M13 14.5h3.5" },
];

export const rhythms: NewsletterProps["rhythms"] = [
  {
    id: "weekly",
    label: "Weekly",
    next: "Thursday, December 24",
    issue: {
      name: "No. 48",
      date: "Thursday, December 17",
      greeting: "Good morning. A quiet week, so this is a letter about small things.",
      parts: {
        new: {
          title: "Drafts you can share",
          text: [
            "Every draft now has its own link. Send it to anybody in the project, and they can comment before it is live. Comments stay when you publish.",
            "Also new this week: search looks inside PDF files, and the log keeps its colors when you copy it. Both are on for everybody.",
          ],
          minutes: 1,
        },
        guide: {
          title: "Give each agent a limit",
          text: [
            "Open an agent, press Limits, and set how much it may spend in a day. When it gets there, it stops and sends you a message. Nothing is lost.",
            "Start low. Most agents that sort or answer need less than two dollars a day. Look at the first week, then double what it really used.",
          ],
          minutes: 2,
        },
        inside: {
          title: "Eleven minutes without sign-ups",
          text: [
            "On Monday, new people could not sign up from 9:04 to 9:15. A certificate had ended, and the reminder went to somebody who left in May.",
            "Reminders now go to a team, not to one person. We also looked at all the others. Two more would have ended in January.",
          ],
          minutes: 1,
        },
      },
      stamp,
      from: "Mira, who writes it",
    },
  },
  {
    id: "monthly",
    label: "Monthly",
    next: "Thursday, January 7",
    issue: {
      name: "November in one letter",
      date: "Thursday, December 3",
      greeting: "Good morning. Four weeks, one letter, and builds that are three times faster.",
      parts: {
        new: {
          title: "Builds in 40 seconds",
          text: [
            "They used to take two minutes. Packages now stay on the machine that builds, and only what changed is loaded again. You do not have to do anything.",
            "In November we also added keys that end by themselves, a page for all your secrets, and eleven new tools for agents.",
          ],
          minutes: 2,
        },
        guide: {
          title: "The release checklist everyone asked for",
          text: [
            "Four lines: the tests are green, one person has read it, you know how to go back, and somebody is at their desk for the next hour.",
            "Put it in the template for pull requests, so nobody has to remember it. If a line is always checked without a look, take it out.",
          ],
          minutes: 3,
        },
        inside: {
          title: "We deleted 140 old settings",
          text: [
            "Thirty of you told us which ones you really use. The oldest was from our first year, and nobody had opened it since.",
            "If you miss one, write to us. We have the list, and we can bring it back in a day.",
          ],
          minutes: 2,
        },
      },
      stamp,
      from: "Mira, who writes it",
    },
  },
];
