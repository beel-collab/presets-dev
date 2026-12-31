import type { ComponentDocs } from "./types";

export const stepForm: ComponentDocs = {
  name: "step-form",
  whenToUse: ["Forms with more than about eight questions that fall into groups, such as a booking, an application or a claim.", "Forms where one answer decides what else you need to know."],
  whenNotToUse: [
    "Up to eight short questions. Put them on one page, with fields.",
    "Things people do in any order over some days. Use an onboarding checklist.",
    "Showing how far an order is. Use a stepper.",
  ],
  examples: [{ title: "Step form", description: "Fill it in, change one line from the review, and reload the page in between.", file: "examples/step-form/basic.tsx" }],
  parts: [
    {
      name: "StepForm",
      props: [
        { name: "title", type: "string", description: "What the form is for, such as “Book a training for your team”." },
        { name: "steps", type: "FormStep<Answers>[]", description: "The questions, in groups. Each has title, heading, Fields (a component that gets answers and set), isDone, summary, and lines for the review." },
        { name: "noAnswers", type: "Answers", description: "Every answer before people start, such as an empty text." },
        { name: "thanks", type: "(answers: Answers) => { title: string; text?: ReactNode }", description: "What people read after sending, and when they hear from you." },
        { name: "onSubmit", type: "(answers: Answers) => Promise<unknown>", description: "Sends the answers. Throw an error when it did not work, and they stay in the form." },
        { name: "saveAs", type: "string", default: '"step-form"', description: "The name of the draft in the browser. Two forms need two names." },
        { name: "sendLabel", type: "string", default: '"Send"', description: "What the last button says." },
        { name: "againLabel", type: "string", description: "What the button after sending says, to start again. Without it, there is no button." },
        { name: "className", type: "string", description: "Changes the look of the card." },
      ],
    },
    { name: "Question", description: "One field with its label, a hint and its messages. The review finds it by its name. In step-form-question.tsx." },
    { name: "FormStep, StepFieldsProps", description: "The types of a step and of its Fields. In step-form-types.ts." },
  ],
  keyboard: [
    { keys: "Enter", action: "In a field: checks the step and goes to the next one." },
    { keys: "Tab", action: "Moves through the questions, Back and Next." },
    { keys: "Enter on a line in the review", action: "Opens that question. The next press of the button goes straight back to the review." },
  ],
  accessibility: [
    "After each step the focus goes to its heading, and screen readers hear which step it is.",
    "When something is missing, the focus goes to the first question that needs an answer, and its message is read out.",
    "From the review, the focus goes to the question itself, and then back to the line that is different.",
    "With less motion, steps change at once.",
  ],
  aiNotes: [
    "Write the questions in a file of your own: a type for the answers, noAnswers and the steps list. The example shows one with three steps. Keep both outside your component.",
    "onSubmit has to send the answers to your server. Check all of them again there.",
    "A step is checked by its own fields: required, type and the messages in Question. Wrap every field in Question. Also say in isDone what the step needs, because nothing is sent before every step is done. Answers can come from a draft that is weeks old, so check there too if a day is still possible and a choice still exists.",
    "Answers are saved in localStorage while people type, and removed after sending. Leave out card numbers, passwords and health data, or change step-form-draft.ts to use your server.",
    "All fields are controlled. A new one needs a value, and a call to set.",
    "The data-question attribute on each field is how the review finds it. Keep it when you write your own field.",
    "The steps have no address of their own, so the Back button of the browser leaves the form. The draft is still there after that.",
  ],
  related: ["stepper", "field", "radio-cards", "onboarding-checklist", "onboarding-survey"],
};
