import type { ComponentDocs } from "./types";

export const testResults: ComponentDocs = {
  name: "test-results",
  whenToUse: ["Deciding if a new prompt or model may go live, after both versions answered the same test questions."],
  whenNotToUse: [
    "One question, and people say which answer they like better. Use model compare.",
    "Writing the prompt and trying it with one example. Use prompt editor.",
    "Any other list of rows to sort and search. Use data-table.",
    "What changed in a file. Use code-diff.",
  ],
  examples: [
    {
      title: "Test results",
      description: "The total went up, but Security went down. Press that line, and all numbers and the list are only about it. One question got no answer at all. Open it and ask again.",
      file: "examples/test-results/basic.tsx",
    },
  ],
  parts: [
    {
      name: "TestResults",
      props: [
        { name: "title", type: "string", default: '"Test results"', description: "What was tested." },
        { name: "cases", type: "TestCase[]", description: "Leave it out while you load. Every question that both versions answered, with its topic, checks and both answers. All numbers are worked out from it." },
        { name: "versions", type: "{ before: string; after: string }", description: "The names of the two versions." },
        { name: "onVerdict", type: "(id, verdict?) => Promise<unknown>", description: "Saves that a person counts the new answer as right or wrong. Undefined when the checks count again. Throw an error, and the choice goes back." },
        { name: "onRunAgain", type: "(id) => Promise<TestCase>", description: "Asks the new version once more when no answer came. Return the question with its new answer and checks. Without it, there is no button for that." },
        { name: "loading", type: "boolean", default: "false", description: "Shows gray shapes, also when cases is missing." },
        { name: "currency, locale", type: "string", default: '"USD", "en-US"', description: "For the costs, times and numbers." },
      ],
    },
    {
      name: "TestCase",
      description: "The data of one question, not a component.",
      props: [
        { name: "checks", type: "{ label, before, after }[]", description: "What a right answer does, and which version did it. An answer is right when it passes all of them." },
        { name: "before, after", type: "{ text, time, cost }", description: "The answers, with the seconds they took and what they cost. An empty text means that no answer came, and problem says why in one sentence." },
        { name: "verdict", type: '"right" | "wrong"', description: "What a person decided about the new answer, against the checks." },
      ],
    },
  ],
  keyboard: [
    { keys: "Up / Down arrow", action: "On the topics: moves to another one, and all numbers follow." },
    { keys: "Left / Right arrow", action: "Moves between Broke, Got better, Still wrong and Still right." },
    { keys: "Enter or Space", action: "On a question: opens or closes both answers. On Next question: closes this one and goes on." },
  ],
  accessibility: [
    "Each topic is a radio button that says its numbers, such as Security: 3 of 5 right, 5 before. The line only shows the same.",
    "Up and down differ by plus and minus, right and wrong by a check and a cross, not only by color.",
    "Words that differ between the answers are marked in both of them.",
    "After Next question, the focus is on that question. After you decide about an answer, the new total is read out as soon as it is saved.",
  ],
  aiNotes: [
    "Pass cases from your last run, the names of both versions, and onVerdict. The answers in the example are made up.",
    "This only shows results. Your server runs both versions and the checks. Run each question with the same settings, or the comparison means nothing.",
    "Leave out questions that only one version answered. Otherwise the totals compare different tests.",
    "Write each check as something people can see in the answer, such as Says 240 dollars. When a model does the checking, look at some of its results yourself.",
    "Do not pass totals. Everything is worked out from cases in test-results-sums.ts, so numbers and list always fit. The time is the median.",
    "Answers can contain anything. They are shown as plain text, so keep it that way.",
    "Test questions often come from real customers. Take out names and addresses before you save them.",
  ],
  related: ["prompt-editor", "model-compare", "code-diff", "data-table"],
};
