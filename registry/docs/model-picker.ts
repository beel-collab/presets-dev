import type { ComponentDocs } from "./types";

export const modelPicker: ComponentDocs = {
  name: "model-picker",
  whenToUse: ["Choosing between AI models by who makes them and what they are good at.", "Next to a prompt field, or in the settings of an AI app."],
  whenNotToUse: ["Any other list of options. Use a select, or a combobox when it is long.", "Two or three options that should always be visible. Use radio cards."],
  examples: [
    { title: "Basic", description: "Arrow up and down choose the model, left and right the effort.", file: "examples/model-picker/basic.tsx" },
    { title: "Speed and price", description: "Two more columns, when it helps people to choose.", file: "examples/model-picker/marks.tsx" },
    { title: "Many models", description: "A search field shows from 8 models on. It also searches what they are good at.", file: "examples/model-picker/long.tsx" },
  ],
  parts: [
    {
      name: "ModelPicker",
      description: "A button with the chosen model that opens the list. It also takes the props of Button, such as variant.",
      props: [
        { name: "models", type: "ModelOption[]", description: "The models, best first." },
        { name: "value", type: "{ model: string; effort?: string }", description: "The choice, when you control it." },
        { name: "defaultValue", type: "{ model: string; effort?: string }", description: "The first choice, when you do not. Without it, the first model." },
        { name: "onValueChange", type: "(value: { model, effort? }) => void", description: "Called when the model or the effort changes." },
        { name: "searchFrom", type: "number", default: "8", description: "How many models it takes to show the search field." },
        { name: "side", type: '"top" | "right" | "bottom" | "left"', default: '"bottom"', description: "Where it opens. It flips when there is no room." },
        { name: "align", type: '"start" | "center" | "end"', default: '"start"', description: "How it lines up with the button." },
      ],
    },
    {
      name: "ModelOption",
      description: "The data of one model, not a component.",
      props: [
        { name: "value, name", type: "string", description: "What your code uses, and what people see." },
        { name: "icon", type: "ReactNode", description: "The logo of the company that makes it. It also stands in the button." },
        { name: "goodAt", type: "string", description: "What it is good at, in a few words." },
        { name: "speed, price", type: "1 | 2 | 3", description: "Optional. From slow to fast, and from cheap to expensive. The columns only show when a model has one." },
        { name: "efforts", type: "{ value, label }[]", description: "How hard it can think, from little to much. Leave it out when people cannot choose." },
        { name: "disabledReason", type: "string", description: "Why people cannot pick it now. Shows instead of goodAt." },
      ],
    },
  ],
  keyboard: [
    { keys: "Enter or Space", action: "Opens the list. In the list, Enter picks the model and closes it." },
    { keys: "Up / Down arrow", action: "Moves through the models." },
    { keys: "Left / Right arrow", action: "Changes the effort, while the search is empty." },
    { keys: "Tab", action: "Moves to the effort." },
    { keys: "Esc", action: "Closes it and goes back to the button." },
  ],
  accessibility: [
    "Speed and price are said in words, such as fast, low price.",
    "The button says the chosen model and effort.",
    "On phones, short lists do not open the keyboard.",
  ],
  aiNotes: [
    "Replace the sample models with the ones your app offers. Speed and price are your own judgment from 1 to 3, compared with the other models in the list. Leave them out when you are not sure.",
    "Send both parts of the value with each request: the model and the effort.",
    "When people switch to a model without the chosen effort, the middle one is taken and onValueChange gets it. A model without efforts gives no effort at all.",
    "Write goodAt for people who do not know the models. Do not list features.",
    "Check on your server that people may use the model. disabledReason only stops the press.",
    "Keep it to the models people need. Five good choices beat twenty.",
  ],
  related: ["prompt-input", "context-meter", "select", "combobox"],
};
