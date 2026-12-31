import type { ComponentDocs } from "./types";

export const trialBanner: ComponentDocs = {
  name: "trial-banner",
  whenToUse: ["The top of an app that people try for some days before they pay."],
  whenNotToUse: [
    "News or an offer for everyone. Use a banner.",
    "Something the plan does not have. Use the upgrade prompt.",
    "A payment that failed. Use the billing overview.",
  ],
  examples: [
    { title: "In an app", description: "Choose another day below to see how the line changes. Close it, and it comes back in the next stage.", file: "examples/trial-banner/basic.tsx" },
    { title: "A card with all steps", description: "For the home page of the app. The days fill up, and what happens after them is always open.", file: "examples/trial-banner/card.tsx" },
    { title: "A note in a sidebar", description: "The shortest form, for the bottom of the menu.", file: "examples/trial-banner/note.tsx" },
  ],
  parts: [
    {
      name: "TrialBanner",
      props: [
        { name: "trial", type: "Trial", description: "Three days, such as \"2026-12-29\": start, end (the last day, and it still works), and deletedOn (when you delete what people made)." },
        { name: "layout", type: "\"line\" | \"card\" | \"note\"", default: "\"line\"", description: "A line across the top of the app, a card for its home page, or a small note for a sidebar from about 200 pixels wide." },
        { name: "things", type: "string", default: "\"work\"", description: "What people made and lose after the trial, such as \"projects\". It stands in the sentences." },
        { name: "today", type: "string", description: "The day of today at your company. It decides the stage." },
        { name: "planHref", type: "string", description: "Where people choose a plan." },
        { name: "copyHref", type: "string", description: "Where people get a copy of everything they made." },
        { name: "closedIn", type: "TrialStage", description: "The stage in which people closed it before: early, late, last, ended, leaving or deleted. It stays away until the next one." },
        { name: "onClose", type: "(stage: TrialStage) => void", description: "Called when people close it. Save the stage here." },
        { name: "locale", type: "string", default: '"en-US"', description: "The language for the days." },
        { name: "className", type: "string", description: "Changes the look of the line." },
      ],
    },
    { name: "getWords and getSteps", description: "At the top of trial-banner.tsx. All words are here. Change them to what really happens in your product." },
    { name: "readTrial", description: "In trial-banner-days.ts. Gives the stage and the days that are left, also on your server." },
  ],
  keyboard: [
    { keys: "Tab", action: "Moves through Choose a plan, After the trial and Close." },
    { keys: "Enter or Space", action: "Opens or closes the three steps. After closing the line, the focus goes to the next control on the page." },
  ],
  accessibility: [
    "It is a region named Trial.",
    "Each stage has its own words and not only its own color. The small bars for the days are only a picture of the number in the text.",
    "When the stage changes while the page is open, the new words are read out. Nothing counts down.",
  ],
  aiNotes: [
    "Work out today on your server in the time zone in which the trial ends, so everyone sees the same number.",
    "The words are promises. Read getWords and getSteps at the top of trial-banner.tsx, and write what your product really does: what still works after the trial, whether you charge by yourself, and when you delete.",
    "Closing is not saved. In onClose, save the stage, for example in a cookie. Read it on the server and pass it as closedIn, so a closed line never flashes.",
    "Use one layout on a page. The line and the note go on every page, the card only on the home page. Save closedIn for all of them together.",
    "Set things to the word your product uses.",
    "Put the line above the header of the app, only for workspaces on a trial. Leave it out once somebody chose a plan.",
    "It comes back in each new stage: the last 3 days, the last day, after the end, and 7 days before you delete. Change the two numbers at the top of trial-banner-days.ts.",
    "The line does not lock anything. After the end, your server has to refuse changes.",
    "copyHref has to be a real download that works until deletedOn. The page promises it.",
  ],
  related: ["banner", "upgrade-prompt", "plan-comparison", "checkout", "cancel-plan"],
};
