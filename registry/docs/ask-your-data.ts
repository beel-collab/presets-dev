import type { ComponentDocs } from "./types";

export const askYourData: ComponentDocs = {
  name: "ask-your-data",
  whenToUse: ["People who have questions about their numbers, and do not want to build a report.", "Answers that people have to be able to check."],
  whenNotToUse: [
    "Numbers people look at every day. Use a dashboard with charts.",
    "One finding that you already know. Use an insight card.",
    "Questions about texts and help pages. Use AI search.",
  ],
  examples: [
    { title: "An answer", description: "Change one of the three choices, and the sentence, the chart and the steps change too.", file: "examples/ask-your-data/basic.tsx" },
    { title: "Before the first question", description: "The example knows three questions.", file: "examples/ask-your-data/start.tsx" },
  ],
  parts: [
    {
      name: "AskYourData",
      props: [
        { name: "ask", type: "AskData", description: "Finds the answer. It gets { question, choices, history, signal } and returns a DataAnswer. Throw an error when it did not work." },
        { name: "about", type: "string", description: "What people ask about, such as “your product”. It is part of the words in the box." },
        { name: "suggestions", type: "string[]", description: "Questions to start from." },
        { name: "defaultAnswers", type: "{ question, answer }[]", description: "Answers that are already there, oldest first." },
        { name: "locale", type: "string", default: '"en-US"', description: "For the numbers." },
        { name: "...props", type: 'ComponentProps<"div">', description: "Everything else is passed through." },
      ],
    },
    {
      name: "DataAnswer",
      description: "A type. One answer.",
      props: [
        { name: "text", type: "string", description: "The answer in one or two sentences." },
        { name: "result", type: "DataResult", description: "The numbers: title, columns, rows and the view that fits best: bars, line or table. The first column has the names. highlight names the row that answers the question." },
        { name: "choices", type: "DataChoice[]", description: "What the AI had to decide, such as the time: id, label, value and options. People can change it." },
        { name: "steps", type: "string[]", description: "How it was worked out, in plain words." },
        { name: "query", type: "{ code, lang }", description: "The query that ran." },
        { name: "more", type: "string[]", description: "What people may want to ask next." },
      ],
    },
  ],
  keyboard: [
    { keys: "Enter in the box", action: "Asks the question." },
    { keys: "Left and Right in the chart", action: "Go from one number to the next." },
    { keys: "Up and Down in a choice", action: "Move through the options." },
  ],
  accessibility: [
    "After a question the focus goes to it, and the answer is read out when it is there.",
    "Every chart can be read with the arrow keys and shown as a table.",
    "While a change is worked out the old numbers stay, and it is said that they are old when it fails.",
  ],
  aiNotes: [
    "Let the database work out every number, also the ones in text. A model that writes numbers from memory gets them wrong.",
    "Run queries with a user that can only read, only sees the rows of this customer, and has a time limit.",
    "Put everything the model had to guess into choices: the time, what counts, which part. When people change one, ask gets it back in choices with the same question.",
    "The first column of rows is the name. All others are numbers or null, not texts such as “$1,240”. Put that into format.",
    "Use view line only for time, with one column of numbers.",
    "steps are for people. Write “without test accounts”, not the names of tables.",
  ],
  related: ["insight-card", "bar-chart", "line-chart", "metric-explorer", "ai-search"],
};
