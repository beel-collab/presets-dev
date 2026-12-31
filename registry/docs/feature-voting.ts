import type { ComponentDocs } from "./types";

export const featureVoting: ComponentDocs = {
  name: "feature-voting",
  whenToUse: ["A short list of ideas where people say what they want next.", "A vote button beside one idea, on its own page."],
  whenNotToUse: [
    "A whole page where people also post, search and read answers. Use a feedback board.",
    "Yes or no to one answer, such as from an AI. Use response feedback.",
    "Emoji under a message. Use reactions.",
  ],
  examples: [
    { title: "A list to vote on", description: "With a tab for each state. The count changes at once, and a vote can be taken back.", file: "examples/feature-voting/basic.tsx" },
    { title: "A vote that is not saved", description: "Press one. The count goes back and the row says why.", file: "examples/feature-voting/failed.tsx" },
    { title: "A short list", description: "Without tabs, and with ideas that have no state yet.", file: "examples/feature-voting/short.tsx" },
    { title: "Only the button", file: "examples/feature-voting/button.tsx" },
  ],
  parts: [
    {
      name: "FeatureVoting",
      props: [
        {
          name: "features",
          type: 'VotingFeature[]',
          description: 'Each has id, title and votes, and may have text, voted and state: "review", "planned", "started", "done" or "declined". They show in the order you give.',
        },
        { name: "onVote", type: "(id: string, voted: boolean) => unknown", description: "Saves the vote, or takes it back. Return a promise. When it fails, the count goes back." },
        { name: "tabs", type: "boolean", default: "false", description: "Shows a tab for all of them and one for each state in the list, with the numbers." },
      ],
    },
    {
      name: "VoteButton",
      description: "Only the button. You keep the vote yourself.",
      props: [
        { name: "feature", type: "string", description: "What people vote for. Screen readers say it." },
        { name: "votes", type: "number", description: "All votes, with the one of this person." },
        { name: "voted", type: "boolean", default: "false", description: "This person voted for it." },
      ],
    },
  ],
  keyboard: [
    { keys: "Tab", action: "Moves to the next vote button." },
    { keys: "Left and right arrow", action: "On the tabs, moves to the next one. Enter opens it." },
    { keys: "Enter or Space", action: "Votes, or takes the vote back." },
  ],
  accessibility: ["Each button says the feature and the count, and that it is pressed.", "A vote that is not saved is announced.", "The state is an icon and a word, not only a color."],
  aiNotes: [
    "votes includes the vote of this person. With voted: true and votes: 12, taking it back shows 11.",
    "onVote must throw or reject when the server says no. With fetch, check response.ok and throw.",
    "Do not add 1 to votes yourself while saving. The list does that. New numbers from your server can come in at any time.",
    "Sort the list before you pass it, and not again after each vote, or rows jump away under the pointer.",
    "A feature that is done or declined shows its votes and no button. Say in text why it is declined.",
    "Use tabs from about six features on. A state that no feature has gets no tab.",
    "Let your server allow one vote per person. The button alone does not stop anyone.",
  ],
  related: ["feedback-board", "reactions", "response-feedback", "rating"],
};
