import type { ComponentDocs } from "./types";

export const modelRace: ComponentDocs = {
  name: "model-race",
  whenToUse: ["Finding the model that is fast enough and good enough for a kind of question.", "Showing the difference between two to four models, prompts or settings."],
  whenNotToUse: ["A fair choice without names. Use the model compare block.", "Choosing a model for a chat. Use the model picker."],
  examples: [{ title: "Basic", description: "It starts when you see it. Put the word fail in a question to see one that breaks.", file: "examples/model-race/basic.tsx" }],
  parts: [
    {
      name: "ModelRace",
      props: [
        { name: "models", type: "RaceModel[]", description: "Two to four: { id, name, icon, detail }." },
        { name: "answer", type: "({ question, model, signal }) => AsyncIterable<string>", description: "Gives the answer of one model, piece by piece. Throw an error when it fails." },
        { name: "defaultQuestion", type: "string", description: "Runs once, when the block comes into view." },
        { name: "onPick", type: "({ question, model }) => void", description: "Called when people choose the best answer." },
        { name: "locale", type: "string", default: '"en-US"', description: "The language for the times." },
        { name: "className", type: "string", description: "For the whole block." },
      ],
    },
  ],
  keyboard: [
    { keys: "Tab", action: "Moves through the buttons of each answer, then to the question field." },
    { keys: "Enter", action: "Sends the question." },
  ],
  accessibility: ["Screen readers hear the order once, when all answers are over.", "Every bar has its time next to it in numbers.", "The places are words, not only colors."],
  aiNotes: [
    "The times are measured in the browser, so they include your own server and the network. Say so when you publish them.",
    "Start all calls at the same moment on the server too. A queue would make the last one look slow.",
    "Pass the signal on to the model call, so Stop all really stops the cost.",
    "Leave defaultQuestion out when each run costs real money.",
  ],
  related: ["model-compare", "model-picker", "generation-stats", "model-card"],
};
