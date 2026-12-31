import type { ComponentDocs } from "./types";

export const modelCard: ComponentDocs = {
  name: "model-card",
  whenToUse: [
    "People decide which AI model to use, and want to see what changes against the one they know.",
    "A page that shows the models you offer, one card for each.",
  ],
  whenNotToUse: [
    "Switching the model while writing. Use a model picker.",
    "Finding out which model answers better. Use model compare.",
    "A bill with many numbers to fill in. Use a cost calculator.",
  ],
  examples: [
    { title: "Compared with another one", description: "Choose the other model. The sentence and the bars follow. Move the slider to see the bill of a month.", file: "examples/model-card/basic.tsx" },
    { title: "Several to choose from", description: "Without others, the numbers are a quiet list.", file: "examples/model-card/alone.tsx" },
  ],
  parts: [
    {
      name: "ModelCard",
      props: [
        { name: "model", type: "ModelFacts", description: "id, name, maker, goodAt, can, price { read, write } for a million tokens, speed in tokens a second, and memory in tokens. A number you leave out is not shown. results are tests: name, hint, solved and of." },
        { name: "others", type: "ModelFacts[]", description: "Models people can hold next to it. The model itself may be in the list." },
        { name: "against, defaultAgainst", type: "string", description: "The id of the other model. By default the first one." },
        { name: "onAgainstChange", type: "(id: string) => void", description: "Called when people choose another one." },
        { name: "usage", type: "{ read, write, messages?, most? }", description: "The tokens of one usual message. It adds a slider for the messages of a month, with the bill for both models. messages is where it starts, most is where it ends." },
        { name: "icon", type: "ReactNode", description: "Your logo or drawing. By default the first letter of the name." },
        { name: "currency, locale", type: "string", default: '"USD", "en-US"', description: "For the numbers. The words are English." },
        { name: "children", type: "ReactNode", description: "One button, such as Use this model." },
      ],
    },
    { name: "compareModels", description: "The sentence by itself, in model-card-facts.ts. It also works on the server. compareModels(model, other, locale)." },
  ],
  keyboard: [
    { keys: "Left / Right arrow", action: "On the slider: fewer or more messages." },
    { keys: "Enter, Space or arrow keys", action: "On the name of the other model: opens the list and moves through it." },
  ],
  accessibility: [
    "Every number is text, with the name of its model. The bars are only for the eyes.",
    "The sentence is read out when people choose another model.",
    "The two bars differ in height too, not only in color.",
  ],
  aiNotes: [
    "Use the real numbers of the maker, and check them often, because prices change. Do not guess speed or memory. Leave out what you do not know.",
    "price is for a million tokens, not for a thousand, and not in cents.",
    "The bars go from zero to the larger of the two, so a short bar for a price is good and a short bar for the memory is not. The sentence says which is which. Do not color them green and red.",
    "The hints count about 650 tokens for a page. For languages that take more tokens, that is too kind.",
    "goodAt is one sentence that helps to choose. Do not put a test score in it. Those go in results.",
    "Test your models with your own tasks, the same ones for each, and use the same names in results. Scores from other places are hard to compare.",
    "For usage, take the average of your real messages. The old messages of a chat are read again each time, so count them too.",
  ],
  related: ["model-picker", "model-compare", "cost-calculator", "generation-stats", "context-meter"],
};
