import type { ComponentDocs } from "./types";

export const referralCard: ComponentDocs = {
  name: "referral-card",
  whenToUse: ["Asking people to bring friends, with something for both.", "A page or a tab where people see who came through their link and what they earned."],
  whenNotToUse: ["Inviting people to work in the same team. Use invite-people.", "Sharing one file or project. Use share-panel.", "Buying more places for a team. Use seat-manager."],
  examples: [
    { title: "On the way to a reward", description: "Each friend who subscribed takes a place. Press Remind on an invited friend, and switch above the card to see a reminder that was not sent.", file: "examples/referral-card/basic.tsx" },
    { title: "Before the first friend", description: "In a narrow place, without any friends.", file: "examples/referral-card/start.tsx" },
  ],
  parts: [
    {
      name: "ReferralCard",
      props: [
        { name: "title", type: "ReactNode", description: "The offer in a few words, such as Give €20, get €20." },
        { name: "description", type: "ReactNode", description: "What both get, and when." },
        { name: "link", type: "string", description: "The whole address, with https. It shows without it, and is copied with it." },
        { name: "friends", type: "ReferralFriend[] | null", description: 'The newest first: id, name, status, date and maybe src. The status is "invited", "joined" or "done". null while they load.' },
        { name: "rewards", type: "{ friends: number; title: string }[]", default: "[]", description: "What people get for how many friends, from small to large. The count starts at the first friend, not at the last reward." },
        { name: "earned", type: "ReactNode", description: "What people earned so far, already written out, such as €80." },
        { name: "onRemind", type: "(friend: ReferralFriend) => Promise<unknown>", description: "Adds a Remind button for invited friends. Throw an error when it did not work." },
        { name: "statusLabels", type: "Record<status, string>", default: "Invited, Signed up, Subscribed", description: "Your own words for how far a friend is." },
        { name: "locale", type: "string", default: '"en-US"', description: "How dates are written." },
      ],
    },
  ],
  keyboard: [{ keys: "Tab", action: "Goes to the link, which is selected at once, then to the buttons." }],
  accessibility: [
    "The way to the reward is also a sentence, such as 2 more friends for 6 months free.",
    "Each status is a word. The subscribed one also has a check.",
    "A reminder that was sent, or not, is read out.",
    "Every Remind button says who it is for.",
  ],
  aiNotes: [
    "Only friends with the status done count for a reward. Set it when they did what the offer asks for, such as paying, not when they sign up.",
    "Pass every friend who is done, not only the first page. The places and the count come from this list.",
    "Sort friends with the newest first, and rewards from few to many friends.",
    "Write in description when the money comes. That is the first question people have.",
    "Decide on your server who earned what. The card only shows it.",
    "The Share button only shows where the browser has a list of apps, mostly on phones.",
  ],
  related: ["invite-people", "share-panel", "copy-button", "progress"],
};
