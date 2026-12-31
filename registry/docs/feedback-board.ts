import type { ComponentDocs } from "./types";

export const feedbackBoard: ComponentDocs = {
  name: "feedback-board",
  whenToUse: ["A public or members-only page where customers say what they miss, vote for it, and see what you do with it."],
  whenNotToUse: [
    "Your own plan with dates and people. Use the roadmap.",
    "Moving work through steps with your team. Use the kanban.",
    "Talking under one document or task. Use comments.",
    "News about what is already there. Use the changelog.",
    "Only a short list to vote on, without new ideas or answers. Use feature voting.",
  ],
  examples: [
    {
      title: "Feedback board",
      description: "Type “more games to play” or “warmer chairs” in the field, and see which idea is already there and which one is new.",
      file: "examples/feedback-board/basic.tsx",
    },
  ],
  parts: [
    {
      name: "FeedbackBoard",
      props: [
        { name: "ideas", type: "Idea[]", description: "Leave it out while you load. All ideas with their votes, status and the answer of your team. votes already counts the vote of this person." },
        { name: "title", type: "string", description: "The question above the field." },
        { name: "team", type: "string", description: "Who answers, as it stands inside a sentence." },
        { name: "placeholder", type: "string", description: "Two short examples of an idea." },
        { name: "defaultOpen", type: "string", description: "The id of the idea that is open at first, such as one from a link in an email." },
        { name: "calls", type: "FeedbackServer", description: "Your two server calls: vote(id, voted), and post(title, text), which gives the new idea back with its id and date. Throw an error when one did not work." },
        { name: "loading", type: "boolean", default: "false", description: "Shows gray shapes, also when ideas is missing." },
        { name: "className", type: "string", description: "Changes the look of the board." },
      ],
    },
  ],
  keyboard: [
    { keys: "Enter", action: "In the field: opens the box for details, and posts nothing yet. On an idea: opens or closes it." },
    { keys: "Escape", action: "Goes from the details back to the field, and then clears it." },
    { keys: "Space or Enter on a vote", action: "Votes, or takes the vote back." },
    { keys: "Left and Right", action: "Changes the order between top and new." },
  ],
  accessibility: [
    "The vote is a toggle that says the idea and the number of votes in its name.",
    "How many ideas are close is read out while people type. A new idea gets the focus, and that it is posted is read out.",
    "Each status has its own words and sign, so color is never the only difference.",
    "A vote that was not saved goes back, and the error is read out.",
  ],
  aiNotes: [
    "Write \"You\" as the author of a new idea in post, and it says Your idea. Give the real name to everyone else.",
    "On the server, keep one vote for each person and idea, and count the rows. Do not add 1 to a number, or two presses count twice. Only signed-in people should vote and post.",
    "Fill in also with other words for the same thing. The search compares words, it does not understand meaning, so evening finds “open until 9” only because of also.",
    "The order stays when people vote, on purpose. It changes when they pick another order or filter, or when new ideas come from you.",
    "All ideas are searched in the browser. That is fine for a few hundred. For more, let your server search and pass the result as ideas.",
    "Ideas with the status done or declined take no more votes. Refuse them on the server too, and always say why in answer.",
    "Titles and texts come from strangers. They are shown as plain text. Keep it so, and give your team a way to hide a post.",
  ],
  related: ["changelog", "comments", "roadmap", "support-widget", "feature-voting"],
};
