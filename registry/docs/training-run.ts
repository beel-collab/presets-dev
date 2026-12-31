import type { ComponentDocs } from "./types";

export const trainingRun: ComponentDocs = {
  name: "training-run",
  whenToUse: [
    "People train or fine-tune a model, and want to know whether it still helps, what it costs and which version to keep.",
  ],
  whenNotToUse: [
    "Comparing how two finished models answer. Use model compare or test results.",
    "Any other long job. Use progress or agent run.",
    "A number over weeks or months. Use a line chart.",
  ],
  examples: [
    { title: "No longer getting better", description: "It says so in words. Press Stop, and then use the best version.", file: "examples/training-run/basic.tsx" },
    { title: "It broke", description: "Why, what helps, and going on from the last saved version. Here that fails.", file: "examples/training-run/failed.tsx" },
    { title: "Waiting", description: "Before the first step.", file: "examples/training-run/waiting.tsx" },
  ],
  parts: [
    {
      name: "TrainingRun",
      props: [
        { name: "run", type: "TrainingRunData", description: "The run as your server knows it now: name, about, state, points, steps, saves, seconds, cost and problem. Pass a new one when something changes." },
        { name: "onStop", type: "() => Promise", description: "Stops it, or takes it out of the line while it waits. It asks first. Then pass the new state in run. Throw an error when it did not work." },
        { name: "onContinue", type: "(step: number) => Promise", description: "Goes on from the last saved version, after it stopped or failed." },
        { name: "onUse", type: "(step: number) => Promise", description: "Starts to use the best saved version, when it is done or stopped." },
        { name: "currency, locale", type: "string", default: '"USD", "en-US"', description: "For the numbers. The words are English." },
      ],
    },
    {
      name: "TrainingRunData",
      description: "Data, not a component.",
      props: [
        { name: "state", type: '"waiting" | "running" | "done" | "stopped" | "failed"', description: "Where it is." },
        { name: "points", type: "{ step, train, check? }[]", description: "The loss, in order. train is on the examples it learns from, and null when it was no number any more. check is on examples it has not seen, only for the steps where you measured it." },
        { name: "steps, saves", type: "number, number[]", description: "How many steps are planned, and at which ones a version was saved." },
        { name: "seconds, cost", type: "number", description: "So far. The block works out the rest from the steps." },
        { name: "problem", type: "string", description: "Why it failed or waits, and what helps." },
      ],
    },
  ],
  keyboard: [
    { keys: "Left / Right arrow, Home, End", action: "On the chart: goes through the steps." },
    { keys: "Escape", action: "On the chart: hides the numbers." },
  ],
  accessibility: [
    "Whether it gets better is a sentence, which is read out when it changes. Nobody has to read the chart for it.",
    "The two lines differ in width too, and the checks are also a table for screen readers.",
    "After stopping, the focus is on the new state.",
  ],
  aiNotes: [
    "Send check numbers. Without them the block can only say that it is too early, because the loss on the examples it learns from goes down nearly always.",
    "Keep check examples out of the training, or the best version is the wrong one.",
    "Loss is not always the best measure. If you score answers in another way, pass that number so that lower is better, such as the share of wrong answers.",
    "onStop only asks your server. The block shows Stopped when run.state says so.",
    "Saving a version costs little. Save one every few checks, because the best one can only be used when it was saved.",
    "Long runs may send thousands of points. The chart thins them out by itself, and keeps every check.",
  ],
  related: ["model-compare", "test-results", "line-chart", "agent-run", "cost-calculator"],
};
