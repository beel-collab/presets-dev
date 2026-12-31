import type { Comment, CommentPerson } from "@/components/presets/comments-state";
import type { MentionItem } from "@/components/presets/mention-input-options";
import type { MentionValue } from "@/components/presets/mention-input-value";

// Sample content: the new pricing page of a software company.
export const now = "2026-03-12T15:20:00Z";
export const lastVisit = "2026-03-12T09:00:00Z";

const lena = { id: "lena", name: "Lena Hoff" };
const owen = { id: "owen", name: "Owen Adams" };
const paige = { id: "paige", name: "Paige Nash" };
const sam = { id: "sam", name: "Sam Ortiz" };
const mira = { id: "mira", name: "Mira Solberg" };

export const me: CommentPerson = lena;
export const people: MentionItem[] = [
  { ...lena, description: "Design" },
  { ...owen, description: "Engineering" },
  { ...paige, description: "Support" },
  { ...sam, description: "Billing" },
  { ...mira, description: "Sales" },
];

/** Text with one name in it. Your server saves this shape. */
const say = (text: string, person?: CommentPerson): MentionValue => ({
  text,
  mentions: person ? [{ sign: "@", ...person, start: text.indexOf(`@${person.name}`) }] : [],
});

export const comments: Comment[] = [
  { id: "c1", author: paige, at: "2026-03-09T10:12:00Z", isDone: true, body: say("Could the price be larger? People look for it first, and some scroll past it.") },
  { id: "c2", answerTo: "c1", author: lena, at: "2026-03-09T13:30:00Z", body: say("It is twice as big now.") },
  { id: "c3", answerTo: "c1", author: paige, at: "2026-03-09T13:41:00Z", body: say("Much better, thank you.") },
  {
    id: "c4",
    author: owen,
    at: "2026-03-11T09:05:00Z",
    body: say("The page goes live on Friday at noon. @Lena Hoff will you publish it, or shall I?", lena),
    reactions: [{ emoji: "👀", name: "eyes", count: 1, people: ["Paige Nash"] }],
  },
  { id: "c5", answerTo: "c4", author: lena, at: "2026-03-11T16:48:00Z", body: say("I will, as soon as @Sam Ortiz has checked the prices.", sam) },
  { id: "c6", answerTo: "c4", author: sam, at: "2026-03-12T10:12:00Z", body: say("All checked. An extra seat is $12, not $14. The rest is right.") },
  {
    id: "c7",
    author: mira,
    at: "2026-03-12T13:40:00Z",
    body: say("Should it say how many projects the free plan has? Three customers asked me this week."),
    reactions: [{ emoji: "👍", name: "thumbs up", count: 2, people: ["Owen Adams", "Paige Nash"] }],
  },
];
