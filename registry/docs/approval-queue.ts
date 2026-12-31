import type { ComponentDocs } from "./types";

export const approvalQueue: ComponentDocs = {
  name: "approval-queue",
  whenToUse: ["Going through many things that AI agents want to do, such as replies, orders and changes on a website."],
  whenNotToUse: [
    "One question in the middle of a chat or a run. Use approval.",
    "Seeing how the work goes. Use agent tasks.",
    "Many equal rows that people approve all at once. Use a table with checkboxes.",
  ],
  examples: [
    {
      title: "Approval queue",
      description: "Each request says how risky it is and why. Choose what the agent may do by itself next time, then approve: the rule shows up under the queue.",
      file: "examples/approval-queue/basic.tsx",
    },
  ],
  parts: [
    {
      name: "ApprovalQueue",
      props: [
        { name: "items", type: "QueueItem[]", description: "Leave it out while you load. Everything that waits, oldest first. You can add new ones at any time." },
        { name: "onDecide", type: "(decision: QueueDecision) => Promise<unknown>", description: "Saves { id, answer, effect, reason, rule } when the time for undo is over. Throw an error when it did not work, and the item comes back with what people changed." },
        { name: "rules", type: "ActiveRule[]", description: "What agents may do without asking, each with id, label, agent and icon. It stands under the queue." },
        { name: "onRemoveRule", type: "(id: string) => Promise<unknown>", description: "Takes a rule away. Throw an error when it did not work." },
        { name: "undoTime", type: "number", default: "7000", description: "How long an answer can be taken back, in milliseconds." },
        { name: "loading", type: "boolean", default: "false", description: "Shows gray shapes, also when items is missing." },
      ],
    },
    {
      name: "QueueItem",
      description: "The data of one item, not a component.",
      props: [
        { name: "title, agent, why", type: "string", description: "What will happen, which agent asks, and its reason." },
        { name: "icon", type: "ReactNode", description: "The logo of the agent." },
        { name: "effect", type: "QueueEffect", description: "Exactly what will happen. Kind is message { to, subject, text }, values { changes } or code { file, before, after }." },
        { name: "approveLabel", type: "string", default: '"Approve"', description: "Says what the button does, such as Send reply." },
        { name: "risk", type: "{ level, reasons }", description: "How much can go wrong: low, medium or high, and why in a few short sentences." },
        { name: "rules", type: "{ id, label }[]", description: "What people can allow for the next time. The id of the chosen one comes back in the decision. Leave it out for things that always need a person." },
        { name: "destructive", type: "boolean", default: "false", description: "For things that cannot be undone. The button is red and has no key, and the item cannot be changed." },
      ],
    },
  ],
  keyboard: [
    { keys: "Y / N", action: "Approves or refuses the open item. Y does not work for things that cannot be undone." },
    { keys: "E", action: "Changes what will happen. Ctrl + Enter or ⌘ + Enter approves it, Escape goes back." },
    { keys: "Z", action: "Takes the last answer back. Press it again for the one before." },
    { keys: "Up / Down arrow, or K / J", action: "Opens the item before or after." },
  ],
  accessibility: [
    "The keys only work while the focus is in the queue, and never while people type.",
    "After an answer, the focus is on the title of the next item. After undo, it is on the item that came back.",
    "Each answer is read out, with the way to undo it.",
    "The time for undo stops while the pointer or the focus is on the bar.",
    "The risk is said in words, and its bars do not depend on color.",
    "Two answers within 0.4 seconds count as one, so nobody answers something they have not seen.",
  ],
  aiNotes: [
    "Your agent must wait for onDecide. It is called when the time for undo is over, or when the queue leaves the page before that. If people close the browser tab during that time, the last answers may be lost: to be safe, also save them on the pagehide event with navigator.sendBeacon.",
    "effect in the decision is only there when people changed something. Then do exactly that, not what the agent wrote first.",
    "Work out the risk with fixed checks on your server: who sees it, what it costs, whether it can be undone. Do not let the agent rate its own request.",
    "A rule in the decision only counts when your server checks it before each action. Keep rules narrow: one kind of thing, with a limit.",
    "Put everything that will happen into effect. A title such as Send email is not enough to decide.",
    "Give reason back to the agent, so it does better next time. People can leave it out.",
    "You do not have to remove items after onDecide. They stay away as long as the list is on the page. Leave them out when you load the list again.",
    "Give each item its own id. The same id does not show up a second time.",
    "When people change values, they only change the text in after. Check on your server that a price or date still makes sense.",
  ],
  related: ["approval", "agent-tasks", "code-diff", "tool-servers", "release-checklist"],
};
