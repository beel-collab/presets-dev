import type { ComponentDocs } from "./types";

export const journeyFlow: ComponentDocs = {
  name: "journey-flow",
  whenToUse: ["Finding out which ways people really take through an app or a shop, and on which screen they give up.", "The ways differ a lot. A funnel shows only the one you planned."],
  whenNotToUse: ["A fixed row of steps that everybody takes. Use the funnel chart.", "Money or things that split up. Use the sankey chart.", "Who comes back in later months. Use retention."],
  examples: [
    { title: "The way to a live app", description: "Red ends are people who leave. Press a screen to follow only the people who were there.", file: "examples/journey-flow/basic.tsx" },
    { title: "One screen open", description: "With where people came from, and where they went.", file: "examples/journey-flow/chosen.tsx" },
    { title: "Loading, and when it fails", file: "examples/journey-flow/states.tsx" },
  ],
  parts: [
    {
      name: "JourneyFlow",
      props: [
        { name: "journeys", type: "{ screens: string[]; people: number }[]", description: "Leave it out while you load. Each way with its screens in order, and how many people went exactly this way." },
        { name: "title", type: "string", default: "\"Ways through the app\"", description: "The name at the top." },
        { name: "goal", type: "string", description: "The screen that people should reach. A journey ends there, and that does not count as leaving." },
        { name: "depth", type: "number", default: "5", description: "How many steps to show." },
        { name: "most", type: "number", default: "4", description: "How many screens to show in each step. The smaller ones are added up." },
        { name: "defaultSelected", type: "{ step: number; screen: string }", description: "The screen that is open at the start. The first step is 1." },
        { name: "actions", type: "ReactNode", description: "Goes beside the title, such as a filter for the device or the month." },
        { name: "loading", type: "boolean", default: "false", description: "Shows gray shapes, also when journeys is missing." },
        { name: "failed", type: "boolean", default: "false", description: "Says that loading did not work." },
        { name: "onRetry", type: "() => void", description: "Adds a button to try again when loading failed." },
        { name: "locale", type: "string", default: "\"en-US\"", description: "The language for the numbers." },
      ],
    },
    { name: "countJourneys", description: "Counts who is where at each step. In journey-flow-sums.ts, without React." },
  ],
  keyboard: [
    { keys: "Tab", action: "Moves to the chart, which is one stop, and then to the lists." },
    { keys: "Left / Right arrow", action: "Moves to the step before or after." },
    { keys: "Up / Down arrow", action: "Moves to the screen above or below in the same step." },
    { keys: "Enter / Space", action: "Opens the screen, or closes it again." },
  ],
  accessibility: [
    "Each screen is a button that says its name, how many people were there and how many leave.",
    "The lists below say in words and numbers what the bands show.",
    "On small screens the chart scrolls sideways, and the arrow keys bring the next screen into view.",
  ],
  aiNotes: [
    "Send whole ways, not links from screen to screen. Only whole ways can show where the people of one screen came from three steps before.",
    "Group equal ways on your server first, such as with GROUP BY on the list of screens. Do not send one entry for each person.",
    "Take out reloads, so the same screen does not come twice in a row.",
    "people counts people or visits. Decide for one, and say it in the title when it is visits.",
    "Everything after the goal is cut off. Without a goal, every end counts as leaving.",
    "People who go on after the last step shown are not counted as leaving. Raise depth to see more of their way.",
  ],
  related: ["funnel-chart", "sankey-chart", "retention", "insight-card"],
};
