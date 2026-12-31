import type { ComponentDocs } from "./types";

export const costCalculator: ComponentDocs = {
  name: "cost-calculator",
  whenToUse: [
    "Before you build something with AI: what it will cost each month, and which model fits the money.",
    "A page for people who pay for an AI service by use, and want to know their bill first.",
  ],
  whenNotToUse: [
    "Helping people choose between plans with a fixed price. Use a pricing calculator.",
    "What was already spent. Use usage billing, or a budget report.",
    "Comparing two models in more than the price. Use a model card.",
  ],
  examples: [
    { title: "Four models", description: "Point at a number to drag its arrows, or type a new one. Then switch on the saving, or look at it while the prices load.", file: "examples/cost-calculator/basic.tsx" },
    { title: "Working days, in euros", description: "21 days a month, German numbers and two models without a saving.", file: "examples/cost-calculator/one.tsx" },
  ],
  parts: [
    {
      name: "CostCalculator",
      props: [
        { name: "models", type: "CostModel[]", description: "id, name, goodAt and price { read, write, cached } for a million tokens. The cheapest first. Leave it out while the prices load. With cached, people can switch on the saving." },
        { name: "failed", type: "boolean", default: "false", description: "The prices did not load. The sentence stays, so nothing people typed is lost." },
        { name: "onRetry", type: "() => void", description: "Loads the prices again. Without it, there is no button for that." },
        { name: "defaultUse", type: "CostUse", description: "The numbers it starts with: people and messages on one day, and the words in question, answer and reads. reads is what the AI gets again with every message." },
        { name: "defaultModel", type: "string", description: "The id of the model it starts with. By default the first one." },
        { name: "onChange", type: "({ model, use, reuse, cost }) => void", description: "Called on every change, also many times during a drag. cost is for one month." },
        { name: "title", type: "string", default: '"What will it cost?"', description: "The line above the sentence." },
        { name: "days", type: "number", default: "30", description: "Days in a month on which people use it. 21 for work." },
        { name: "tokensPerWord", type: "number", default: "1.35", description: "Fits English. Most other languages need more." },
        { name: "currency, locale", type: "string", default: '"USD", "en-US"', description: "For the amounts. The words are English." },
        { name: "children", type: "ReactNode", description: "One line or a button at the end, such as the day of the prices." },
      ],
    },
    { name: "getMonthlyCost", description: "The sum by itself, in cost-calculator-sums.ts. It also works on the server." },
  ],
  keyboard: [
    { keys: "Up / Down arrow", action: "In a number: changes it by one step. With Shift, by ten." },
    { keys: "Enter", action: "In a number: works out what was typed, such as 400*3." },
    { keys: "Arrow keys", action: "On a model: chooses the next one." },
  ],
  accessibility: [
    "Each number in the sentence has its own name for screen readers.",
    "Dragging is extra. The arrow keys and typing do the same.",
    "Every bar has its amount in words beside it.",
  ],
  aiNotes: [
    "Pass the real prices of today, and say in children which day they are from. Do not write prices from memory: they change often.",
    "Prices are for a million tokens, in whole units of the currency, not in cents.",
    "reads is the part people forget: instructions, examples, files, and the earlier messages of a long chat, which most services read again each time.",
    "With the saving, all of reads counts at the cached price. The first time costs a little more in real life, so small numbers of messages save less.",
    "It is a guess before you build. For the real bill, count the tokens your service reports.",
  ],
  related: ["pricing-calculator", "model-card", "generation-stats", "usage-billing", "spend-alert"],
};
