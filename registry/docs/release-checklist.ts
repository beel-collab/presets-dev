import type { ComponentDocs } from "./types";

export const releaseChecklist: ComponentDocs = {
  name: "release-checklist",
  whenToUse: ["The page of one release: what must be true before it goes out, who has to say yes, and how many people have it.", "Giving a new version to a few people first, with a way to stop it and take it back."],
  whenNotToUse: [
    "Things a new customer should do first. Use a checklist or an onboarding checklist.",
    "Many things that wait for one person to decide. Use an approval queue.",
    "Telling customers what is new. Use a changelog.",
    "Telling customers what does not work right now. Use uptime status.",
  ],
  examples: [
    {
      title: "Release checklist",
      description: "Run the failed check again and start the release. Or skip it with a reason, and see what happens at 25%.",
      file: "examples/release-checklist/basic.tsx",
    },
  ],
  parts: [
    {
      name: "ReleaseChecklist",
      props: [
        { name: "release", type: "Release", description: "Leave it out while you load. version, previous, title, summary, how many people use it, and the steps in percent. The last step is 100." },
        { name: "checks", type: "ReleaseCheck[]", description: "Leave it out while you load: then gray shapes show, never a release that looks ready. What must be true. With blocks it holds the release back, without it only warns. With person, somebody has to say yes. With strict, nobody can pass it over." },
        { name: "rollout", type: "Rollout", default: "not started", description: "How far it is: state, percent, since and nextAt for the time until the next step, problem when it stopped by itself, and health numbers." },
        { name: "onRun", type: "(check: string) => Promise<unknown>", description: "Runs a failed check again." },
        { name: "onApprove", type: "(check: string) => Promise<unknown>", description: "The person who looks says yes." },
        { name: "onRemind", type: "(check: string) => Promise<unknown>", description: "Reminds somebody else to look." },
        { name: "onPassOver", type: "(check: string, reason: string) => Promise<unknown>", description: "The release can go out without this check. The reason has at least ten letters." },
        { name: "onCountAgain", type: "(check: string) => Promise<unknown>", description: "A check that was passed over counts again." },
        { name: "onStart", type: "() => Promise<unknown>", description: "Gives it to the first step." },
        { name: "onGoOn", type: "() => Promise<unknown>", description: "Goes to the next step now, or goes on after a stop." },
        { name: "onStop", type: "() => Promise<unknown>", description: "Stays where it is." },
        { name: "onTakeBack", type: "() => Promise<unknown>", description: "Gives everyone the version before." },
        { name: "loading", type: "boolean", default: "false", description: "Shows gray shapes, also when the release or its checks are missing." },
        { name: "locale", type: "string", default: '"en-US"', description: "The language for numbers." },
      ],
    },
  ],
  keyboard: [
    { keys: "Tab", action: "Moves from the start button to the buttons of each check." },
    { keys: "Escape", action: "In the reason: closes it. The focus goes back to its button." },
  ],
  accessibility: [
    "The start button can be reached while it waits, and the sentence before it says how many things hold it back.",
    "The hundred people are only a picture. The share and the number of people are in the text, and are read out when they change.",
    "Every state of a check has its own shape, and its name is read out before the title.",
    "After start, stop and taking back, the focus is on the sentence that says what is true now. So a second press does not stop what just started.",
    "After saying yes or running a check again, the focus stays at its row.",
  ],
  aiNotes: [
    "Pass release, checks, rollout, onStart, onStop and onTakeBack. The other callbacks can be left out, and then their buttons are not there. The release in the example is made up and plays by itself.",
    "The page does not count time or start the next step. Your server does, and sends a new rollout. since and nextAt only draw the line that fills up.",
    "Check on your server that nothing holds the release back, that the person may pass something over, and that strict checks never are.",
    "Save who passed a check over, when, and why. Without that the reason is worth nothing later.",
    "Compare the new version with the old one at the same time, not with yesterday. Stop by yourself when it gets worse, and say why in problem.",
    "Taking back works without a question, because it has to be quick. Make sure that the old version can read data that the new one wrote.",
    "Resolve each callback when your server is done, and throw when it did not work. People then see it and can try again.",
    "Give the same person the same version all the time, for example by their id. Otherwise the app changes under their hands.",
  ],
  related: ["checklist", "approval-queue", "changelog", "uptime-status", "onboarding-checklist"],
};
