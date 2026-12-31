import type { ComponentDocs } from "./types";

export const modelCompare: ComponentDocs = {
  name: "model-compare",
  whenToUse: ["Finding out which AI model people like better, for your own questions and without knowing the names."],
  whenNotToUse: [
    "Choosing a model for a chat. Use a model picker.",
    "Two versions of one text, to see what changed. Use code-diff.",
    "Rating a single answer. Use response feedback.",
  ],
  examples: [
    {
      title: "Model compare",
      description: "Read both answers and press A or B. Then you see who wrote them.",
      file: "examples/model-compare/basic.tsx",
    },
  ],
  parts: [
    {
      name: "ModelCompare",
      props: [
        { name: "questions", type: "string[]", default: "[]", description: "Questions people can ask with one press. The next one shows after each pick." },
        { name: "defaultRound", type: "{ question, texts }", description: "A question that has both answers from the start. Without it, the block starts with a text field." },
        { name: "answer", type: "AnswerQuestion", description: "Gets { question, side, signal } and gives back the pieces of one answer. It is called for a and for b. Throw an error when it fails, and people can try again." },
        { name: "reveal", type: "RevealModels", description: "Gets { question, pick }, saves it, and gives back a promise of both models as { name, detail }, A first. Throw an error when it was not saved: then no name shows." },
        { name: "history", type: "ComparedRound[]", default: "[]", description: "Earlier picks, for the score. Only read when the page opens." },
      ],
    },
  ],
  keyboard: [
    { keys: "A / B", action: "Picks the better answer." },
    { keys: "E / N", action: "Says that both are equal, or that neither is good." },
    { keys: "Enter", action: "In the text field: asks the question." },
  ],
  accessibility: [
    "The keys only work while the focus is in the block and not in the text field.",
    "After a question, the focus is on its title. After a pick, it is on the score, and the names are read out.",
    "The better answer has a label, not only another border.",
    "On small screens the answers stand under each other, and the buttons stay at the bottom.",
  ],
  aiNotes: [
    "Pass answer and reveal from your server. The models and answers in the example are made up.",
    "Choose the two models on your server, and mix which one is A for each question. Never send a name to the page before the pick.",
    "answer is called twice for each question, once for each side. Your server has to know that both calls belong together.",
    "A faster answer waits for the slower one, so the speed does not tell who it is. Do not show times or prices before the pick.",
    "A pick cannot be changed, because people know the names by then.",
    "Ask both models for the same form, for example no names and no greeting, or the style gives them away.",
    "Pass history too, or the score starts at zero.",
  ],
  related: ["model-picker", "response-feedback", "markdown", "test-results", "prompt-editor"],
};
