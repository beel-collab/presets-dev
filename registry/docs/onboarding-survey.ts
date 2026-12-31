import type { ComponentDocs } from "./types";

export const onboardingSurvey: ComponentDocs = {
  name: "onboarding-survey",
  whenToUse: ["Right after sign-up, when two to five short answers let you set up the product for someone.", "When the answers start real work, such as connecting an account, and people should see it happen."],
  whenNotToUse: [
    "Many fields, or answers you need, such as an address. Use a step form.",
    "Things to do in the product over the first days. Use an onboarding checklist.",
    "Questions that change nothing. Do not ask them, or ask later.",
    "One choice inside a form. Use radio cards.",
  ],
  examples: [
    {
      title: "Onboarding survey",
      description: "Pick an answer with a press or its number, then press Enter. After the last question the setup runs, and every answer can still be changed.",
      file: "examples/onboarding-survey/basic.tsx",
    },
    { title: "Known answers, and a step that fails", description: "Two answers are known from sign-up. The last step fails the first time and can be tried again.", file: "examples/onboarding-survey/failed.tsx" },
  ],
  parts: [
    {
      name: "OnboardingSurvey",
      props: [
        { name: "questions", type: "SurveyQuestion[]", description: "Each has an id, a short name for the list at the end, a title, and options with an id, a label and an icon." },
        { name: "setup", type: "(answers: SurveyAnswers) => SetupStep[]", description: "What to set up for these answers. Each step has a label and run, which does the work. Throw an error in run when it did not work." },
        { name: "onOpen", type: "(answers: SurveyAnswers) => void", description: "Opens the product. Skipped questions are null." },
        { name: "openLabel", type: "string", description: "The words on the last button, such as Open Presets." },
        { name: "defaultAnswers", type: "SurveyAnswers", description: "What you know already. The survey starts at the first question that is not in here. With an answer for every question it opens on the list of answers." },
        { name: "autoFocus", type: "boolean", default: "false", description: "Puts the focus on the question, so keys work at once. For a page that shows only this." },
        { name: "className", type: "string", description: "Changes the look of the box." },
      ],
    },
  ],
  keyboard: [
    { keys: "1 to 9", action: "Picks the answer with that number." },
    { keys: "Arrow keys", action: "Move between the answers and pick one." },
    { keys: "Enter", action: "Goes on, when an answer is picked." },
    { keys: "Tab", action: "Moves through Skip, the answers, Back and Continue." },
  ],
  accessibility: [
    "The number keys work only while the focus is in this block, so they do not get in the way of other shortcuts.",
    "Each new page gets the focus on its title, so it is read out. After changing an answer from the end, the focus goes to its line.",
    "The answers are real radio buttons. Each step of the setup says when it is done or did not work.",
    "With less motion, pages change at once.",
  ],
  aiNotes: [
    "Do the real work in run of each setup step, such as a call to your server. The check mark comes only when it is over. Do not add steps that only wait.",
    "When people change an answer at the end, setup is called with all answers and all steps run again. Make each step safe to run twice.",
    "Keep it to two to five questions. Four short answers fit best, because they fill two rows.",
    "Use a line icon for each answer, and a logo only for a real product.",
    "Answers live only in this component. To keep them after a reload, save them yourself and pass them as defaultAnswers.",
    "Set autoFocus when the survey is the whole page. Leave it out when it stands inside another page.",
  ],
  related: ["step-form", "onboarding-checklist", "radio-cards", "sign-up"],
};
