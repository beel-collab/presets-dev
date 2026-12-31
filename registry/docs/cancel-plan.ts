import type { ComponentDocs } from "./types";

export const cancelPlan: ComponentDocs = {
  name: "cancel-plan",
  whenToUse: ["The page where people end a plan, a membership or a subscription.", "Offering one honest alternative, such as a pause, next to cancelling."],
  whenNotToUse: ["Changing to a smaller plan. Use plan comparison.", "Deleting one thing. Use a confirm button.", "Deleting an account with everything in it right away. Use a dialog that asks again, because that has no way back."],
  examples: [
    {
      title: "Cancel plan",
      description: "Choose Pause to see the dates change. Cancel, then take it back.",
      file: "examples/cancel-plan/basic.tsx",
    },
  ],
  parts: [
    {
      name: "CancelPlan",
      props: [
        { name: "plan", type: "PlanToCancel", description: "Leave it out while you load. The name, the price with tax, the last paid day, the day the data is deleted, the day a pause ends, the address of a copy, and what people lose: inPause, afterEnd and deletes. Leave out pausedUntil when there is no pause." },
        { name: "stopped", type: '"cancel" | "pause"', description: "What people chose before, when they come back to this page." },
        { name: "onStop", type: '(way: "cancel" | "pause") => Promise<unknown>', description: "Cancels or pauses the plan. Throw an error when it did not work." },
        { name: "onStartAgain", type: "() => Promise<unknown>", description: "Takes it back, as if nothing had happened. Throw an error when it did not work." },
        { name: "onReason", type: "(reasons: string[]) => void | Promise<unknown>", description: "Saves all chosen reasons, each time people press one. Throw an error when it did not work. Without it, nobody is asked why." },
        { name: "backHref", type: "string", description: "Where people go when they keep the plan." },
        { name: "currency", type: "string", default: '"USD"', description: "Three letters. It also decides how many decimals there are." },
        { name: "locale", type: "string", default: '"en-US"', description: "The language for money and dates." },
        { name: "loading", type: "boolean", default: "false", description: "Shows gray shapes, also when the plan is missing." },
      ],
    },
  ],
  keyboard: [
    { keys: "Arrow keys", action: "Choose Cancel or Pause. Only the dates change until people press the button." },
    { keys: "Tab", action: "Moves to the download, then to Cancel plan and Keep plan." },
  ],
  accessibility: [
    "The dates are an ordered list. The line beside it only repeats what the words say.",
    "After cancelling and after taking it back, the focus goes to the title, which says what happened.",
    "The reasons come after it is cancelled and are never needed.",
  ],
  aiNotes: [
    "onStop and onStartAgain have to change the plan on your server. The page says it is cancelled, paused or back only after they are done.",
    "inPause, afterEnd and deletes say what these people really lose. Fill them from their account, with real numbers, or the page is not true.",
    "Keep it honest: do not add a second offer, a question before cancelling, a smaller or paler cancel button, or a step like calling support. In many countries that is against the law.",
    "Until deletedOn, the plan has to come back with everything in it when onStartAgain is called. Do not delete anything earlier.",
    "When people come back after cancelling, pass stopped, or the page asks them to cancel again.",
    "Cancelling asks for no second confirmation, because taking it back is one press. If your plan ends at once, ask again and change the texts.",
  ],
  related: ["plan-comparison", "billing-overview", "confirm-button", "radio-cards"],
};
